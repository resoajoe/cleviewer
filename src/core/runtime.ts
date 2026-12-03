import {
  type Audio,
  type ChannelContext,
  type ChannelDefinition,
  type ChannelInstance,
  type DataProvider,
  type Frame,
  type InputAction,
  type Screen,
  validateManifests,
} from "../sdk";
import type { Storage } from "../sdk";
import { renderIdent } from "../ui/ident";

export type StationId = number;

export interface RuntimeChannel extends ChannelDefinition {}

export interface RuntimeOptions {
  readonly screen: Screen;
  readonly audio: Audio;
  readonly storage: Storage;
  readonly channels: readonly RuntimeChannel[];
  readonly providers?: readonly DataProvider[];
  readonly now?: () => Date;
  readonly monotonic?: () => number;
  readonly onStationChange?: (station: StationId, title: string) => void;
  readonly onStatus?: (message: string) => void;
  readonly onError?: (channelId: string, error: unknown) => void;
  /** Show a brief skippable station ident before the guide. */
  readonly playIdent?: boolean;
}

export const GUIDE_STATION = 0;
export const SETTINGS_STATION = 99;

const MAX_DELTA_MS = 100;
const DIGIT_TIMEOUT_MS = 900;

interface ActiveChannel {
  readonly definition: RuntimeChannel;
  readonly instance: ChannelInstance;
  readonly abort: AbortController;
  readonly generation: number;
  tick: number;
}

type BuiltInView = {
  render(screen: Screen, wallTime: Date): void;
  action(action: InputAction): void;
};

export class Runtime {
  private readonly screen: Screen;
  private readonly audio: Audio;
  private readonly storage: Storage;
  private readonly providers = new Map<string, DataProvider>();
  private readonly channels = new Map<StationId, RuntimeChannel>();
  private readonly orderedStations: StationId[] = [];
  private readonly now: () => Date;
  private readonly monotonic: () => number;
  private readonly onStationChange: ((station: StationId, title: string) => void) | undefined;
  private readonly onStatus: ((message: string) => void) | undefined;
  private readonly onError: ((channelId: string, error: unknown) => void) | undefined;

  private active: ActiveChannel | null = null;
  private station: StationId = GUIDE_STATION;
  private generation = 0;
  private rafId = 0;
  private running = false;
  private lastMono = 0;
  private digitBuffer = "";
  private digitTimer: ReturnType<typeof setTimeout> | null = null;
  private guideView: BuiltInView | null = null;
  private settingsView: BuiltInView | null = null;
  private readonly pendingActions: InputAction[] = [];
  private readonly playIdent: boolean;
  private identRemainingMs = 0;
  private static readonly IDENT_DURATION_MS = 1400;

  constructor(options: RuntimeOptions) {
    this.screen = options.screen;
    this.audio = options.audio;
    this.storage = options.storage;
    this.now = options.now ?? (() => new Date());
    this.monotonic = options.monotonic ?? (() => performance.now());
    this.onStationChange = options.onStationChange;
    this.onStatus = options.onStatus;
    this.onError = options.onError;
    this.playIdent = options.playIdent ?? false;

    for (const provider of options.providers ?? []) {
      this.providers.set(provider.id, provider);
    }

    const validation = validateManifests(options.channels);
    if (!validation.ok) {
      const detail = validation.errors.map((e) => `${e.id}: ${e.message}`).join("; ");
      throw new Error(`Invalid channel manifest(s): ${detail}`);
    }
    for (const channel of validation.ordered) {
      this.channels.set(channel.number, channel as RuntimeChannel);
      this.orderedStations.push(channel.number);
    }
    // Guide and settings are runtime-owned stations, not SDK channels.
    this.orderedStations.push(SETTINGS_STATION);
    this.orderedStations.unshift(GUIDE_STATION);
  }

  setGuideView(view: BuiltInView): void {
    this.guideView = view;
  }

  setSettingsView(view: BuiltInView): void {
    this.settingsView = view;
  }

  get currentStation(): StationId {
    return this.station;
  }

  get identComplete(): boolean {
    return this.identRemainingMs <= 0;
  }

  get channelList(): ReadonlyArray<{ number: StationId; title: string; description: string }> {
    return this.orderedStations.map((number) => {
      if (number === GUIDE_STATION) {
        return { number, title: "THE GUIDE", description: "Channel directory" };
      }
      if (number === SETTINGS_STATION) {
        return { number, title: "SETTINGS", description: "Display, sound and input" };
      }
      const channel = this.channels.get(number);
      return {
        number,
        title: channel?.title ?? "UNKNOWN",
        description: channel?.description ?? "",
      };
    });
  }

  start(): void {
    if (this.running) return;
    this.running = true;
    this.lastMono = this.monotonic();
    if (this.playIdent && !this.storage.get("seenIdent", false)) {
      this.identRemainingMs = Runtime.IDENT_DURATION_MS;
    } else {
      this.tune(GUIDE_STATION);
    }
    const loop = (nowMs: number) => {
      if (!this.running) return;
      const delta = Math.min(MAX_DELTA_MS, Math.max(0, nowMs - this.lastMono));
      this.lastMono = nowMs;
      this.step(delta);
      this.rafId = requestAnimationFrame(loop);
    };
    this.rafId = requestAnimationFrame(loop);
  }

  stop(): void {
    this.running = false;
    if (this.rafId !== 0) cancelAnimationFrame(this.rafId);
    this.rafId = 0;
    this.teardownActive();
  }

  /** One deterministic frame. Public for tests. */
  step(deltaMs: number): void {
    if (this.identRemainingMs > 0) {
      if (this.pendingActions.length > 0) {
        this.pendingActions.length = 0;
        this.finishIdent();
      } else {
        const progress = 1 - this.identRemainingMs / Runtime.IDENT_DURATION_MS;
        renderIdent(this.screen, progress);
        this.identRemainingMs -= deltaMs;
        if (this.identRemainingMs <= 0) this.finishIdent();
        return;
      }
    }

    this.handleActions(this.pendingActions.splice(0));
    const wallTime = this.now();
    const frame: Frame = {
      monoMs: this.monotonic(),
      deltaMs,
      wallTime,
      tick: this.active?.tick ?? 0,
    };

    try {
      if (this.station === GUIDE_STATION && this.guideView) {
        this.guideView.render(this.screen, wallTime);
      } else if (this.station === SETTINGS_STATION && this.settingsView) {
        this.settingsView.render(this.screen, wallTime);
      } else if (this.active) {
        this.active.instance.render(frame);
        this.active.tick += 1;
      }
    } catch (error) {
      this.recover(error);
    }
  }

  dispatch(action: InputAction): void {
    this.pendingActions.push(action);
  }

  private handleActions(actions: InputAction[]): void {
    for (const action of actions) {
      // Global controls are always handled before channel actions.
      switch (action.type) {
        case "guide":
          this.tune(GUIDE_STATION);
          continue;
        case "back":
          this.tune(GUIDE_STATION);
          continue;
        case "mute":
          if ("setMuted" in this.audio) {
            const audio = this.audio as Audio & { setMuted(m: boolean): void; muted: boolean };
            audio.setMuted(!audio.muted);
            this.onStatus?.(audio.muted ? "Sound off" : "Sound on");
          }
          continue;
        case "volumeUp":
        case "volumeDown": {
          const audio = this.audio as Audio & {
            setVolume?(v: number): void;
            volume?: number;
          };
          if (typeof audio.setVolume === "function") {
            const next = (audio.volume ?? 0.7) + (action.type === "volumeUp" ? 0.1 : -0.1);
            audio.setVolume(next);
            this.onStatus?.(`Volume ${Math.round(Math.min(1, Math.max(0, next)) * 100)}`);
          }
          continue;
        }
        case "channelUp":
          this.tuneRelative(1);
          continue;
        case "channelDown":
          this.tuneRelative(-1);
          continue;
        case "digit":
          this.acceptDigit(action.digit);
          continue;
        default:
          break;
      }

      // Built-in views receive their own actions.
      if (this.station === GUIDE_STATION) {
        this.guideView?.action(action);
      } else if (this.station === SETTINGS_STATION) {
        this.settingsView?.action(action);
      } else {
        this.active?.instance.action?.(action);
      }
    }
  }

  private acceptDigit(digit: number): void {
    this.digitBuffer += String(digit);
    if (this.digitTimer) clearTimeout(this.digitTimer);
    if (this.digitBuffer.length >= 2) {
      const target = Number(this.digitBuffer.slice(0, 2));
      this.digitBuffer = "";
      this.tune(target);
      return;
    }
    this.digitTimer = setTimeout(() => {
      const target = Number(this.digitBuffer);
      this.digitBuffer = "";
      this.digitTimer = null;
      if (Number.isInteger(target)) this.tune(target);
    }, DIGIT_TIMEOUT_MS);
  }

  private finishIdent(): void {
    this.identRemainingMs = 0;
    this.storage.set("seenIdent", true);
    this.tune(GUIDE_STATION);
  }

  private tuneRelative(step: number): void {
    const index = this.orderedStations.indexOf(this.station);
    const base = index < 0 ? 0 : index;
    const next = (base + step + this.orderedStations.length) % this.orderedStations.length;
    const station = this.orderedStations[next];
    if (station !== undefined) this.tune(station);
  }

  /** Tune to a station. Invalid targets leave the current station unchanged. */
  tune(target: StationId): void {
    const station = this.resolveStation(target);
    if (station === null) {
      this.onStatus?.(`No channel ${String(target).padStart(2, "0")}`);
      return;
    }
    this.teardownActive();
    this.station = station;
    this.audio.stopAll();

    if (station === GUIDE_STATION || station === SETTINGS_STATION) {
      this.onStationChange?.(station, station === 0 ? "THE GUIDE" : "SETTINGS");
      return;
    }

    const definition = this.channels.get(station);
    if (!definition) return;

    this.generation += 1;
    const generation = this.generation;
    const abort = new AbortController();
    const ctx: ChannelContext = {
      screen: this.screen,
      input: {
        drain: () => this.pendingActions.splice(0),
      },
      audio: this.audio,
      storage: {
        get: (key, fallback) => this.storage.get(`${definition.id}:${key}`, fallback),
        set: (key, value) => this.storage.set(`${definition.id}:${key}`, value),
        remove: (key) => this.storage.remove(`${definition.id}:${key}`),
      },
      data: {
        provider: (id) => this.providers.get(id),
      },
      seed: hashSeed(definition.id),
      signal: abort.signal,
    };

    try {
      const instance = definition.create(ctx);
      if (generation !== this.generation) return;
      this.active = { definition, instance, abort, generation, tick: 0 };
      instance.activate?.();
      this.onStationChange?.(station, definition.title);
      this.onStatus?.(`CH ${String(station).padStart(2, "0")} ${definition.title}`);
    } catch (error) {
      this.onError?.(definition.id, error);
      this.station = GUIDE_STATION;
      this.onStatus?.("Channel failed — returned to guide");
    }
  }

  private resolveStation(target: StationId): StationId | null {
    if (target === GUIDE_STATION || target === SETTINGS_STATION) return target;
    return this.channels.has(target) ? target : null;
  }

  private teardownActive(): void {
    const active = this.active;
    this.active = null;
    if (!active) return;
    try {
      active.instance.deactivate?.();
    } catch {
      // Teardown must never block tuning.
    }
    try {
      active.abort.abort();
      active.instance.dispose?.();
    } catch {
      // ignore
    }
    this.audio.stopAll();
  }

  private recover(error: unknown): void {
    const id = this.active?.definition.id ?? "unknown";
    this.onError?.(id, error);
    this.teardownActive();
    this.station = GUIDE_STATION;
    this.onStationChange?.(GUIDE_STATION, "THE GUIDE");
    this.onStatus?.("Channel error — returned to guide");
  }

  /** Test helper: number of active channel instances. */
  get hasActiveChannel(): boolean {
    return this.active !== null;
  }
}

export function hashSeed(value: string): number {
  let h = 2166136261;
  for (let i = 0; i < value.length; i++) {
    h ^= value.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
