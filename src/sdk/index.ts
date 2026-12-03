/**
 * Cleviewer Channel SDK v0.1
 *
 * A channel is a trusted, build-time TypeScript module. The SDK is a
 * convenience boundary, NOT a security sandbox. Modules run in the same
 * origin with the same privileges as the runtime. Do not load untrusted
 * channel code.
 */

export const SDK_VERSION = 1 as const;
export type SdkVersion = typeof SDK_VERSION;

export const SCREEN_WIDTH = 320;
export const SCREEN_HEIGHT = 240;

/** Curated palette names. Profiles may remap these to different hex values. */
export type Color =
  | "ink"
  | "paper"
  | "cream"
  | "mint"
  | "sky"
  | "amber"
  | "coral"
  | "violet"
  | "slate"
  | "moss"
  | "rose"
  | "gold"
  | "ice"
  | "ember"
  | "night"
  | "white";

export interface Frame {
  /** Monotonic milliseconds since runtime start. Use for animation/durations. */
  readonly monoMs: number;
  /** Milliseconds since previous frame, clamped by the runtime. */
  readonly deltaMs: number;
  /** Injected wall clock. Stable under test. */
  readonly wallTime: Date;
  /** Frame counter since the channel became active. */
  readonly tick: number;
}

export interface Screen {
  readonly width: number;
  readonly height: number;
  clear(color?: Color): void;
  text(x: number, y: number, value: string, color?: Color, scale?: number): void;
  rect(x: number, y: number, w: number, h: number, color: Color): void;
  line(x0: number, y0: number, x1: number, y1: number, color: Color): void;
  pixel(x: number, y: number, color: Color): void;
  /** Safe drawing area in logical pixels after overscan margins. */
  safeArea(): { x: number; y: number; w: number; h: number };
}

export type InputAction =
  | { type: "up" }
  | { type: "down" }
  | { type: "left" }
  | { type: "right" }
  | { type: "ok" }
  | { type: "back" }
  | { type: "guide" }
  | { type: "digit"; digit: number }
  | { type: "channelUp" }
  | { type: "channelDown" }
  | { type: "mute" }
  | { type: "volumeUp" }
  | { type: "volumeDown" };

export interface AudioVoice {
  stop(): void;
}

export interface Audio {
  /** True only after the user has enabled sound with a gesture. */
  readonly enabled: boolean;
  /** Short synthesized tone. Returns a voice handle; bounded by the runtime. */
  tone(options: {
    frequency: number;
    durationMs: number;
    type?: "square" | "triangle" | "sine";
    gain?: number;
    whenMs?: number;
  }): AudioVoice | null;
  stopAll(): void;
}

export interface Storage {
  get<T>(key: string, fallback: T): T;
  set<T>(key: string, value: T): void;
  remove(key: string): void;
}

export interface DataProvider {
  readonly id: string;
  /** Read-only snapshot. Undefined means unavailable, never fabricated. */
  read(): Promise<unknown>;
}

export interface ChannelContext {
  readonly screen: Screen;
  readonly input: {
    /** Actions since the previous frame, in order. */
    drain(): InputAction[];
  };
  readonly audio: Audio;
  readonly storage: Storage;
  readonly data: {
    provider(id: string): DataProvider | undefined;
  };
  readonly seed: number;
  /** Aborted when the channel is deactivated. Cancel async work with it. */
  readonly signal: AbortSignal;
}

export interface ChannelInstance {
  render(frame: Frame): void;
  action?(action: InputAction): void;
  activate?(): void;
  deactivate?(): void;
  dispose?(): void;
}

export interface ChannelManifest {
  id: string;
  /** 01–98. 00 and 99 are reserved for guide and settings. */
  number: number;
  title: string;
  description: string;
  sdk: SdkVersion;
  icon?: string;
}

export interface ChannelDefinition extends ChannelManifest {
  create(ctx: ChannelContext): ChannelInstance;
}

export function defineChannel(definition: ChannelDefinition): ChannelDefinition {
  return definition;
}

export interface ManifestError {
  readonly id: string;
  readonly message: string;
}

/** Validate and order manifests. Rejects duplicates; never silently replaces. */
export function validateManifests(
  manifests: readonly ChannelManifest[],
): { ok: true; ordered: ChannelManifest[] } | { ok: false; errors: ManifestError[] } {
  const errors: ManifestError[] = [];
  const ids = new Set<string>();
  const numbers = new Set<number>();

  for (const m of manifests) {
    if (!/^[a-z][a-z0-9-]{0,31}$/.test(m.id)) {
      errors.push({ id: m.id, message: "id must be lowercase kebab-case, 1–32 chars" });
    }
    if (ids.has(m.id)) errors.push({ id: m.id, message: "duplicate id" });
    ids.add(m.id);

    if (!Number.isInteger(m.number) || m.number < 1 || m.number > 98) {
      errors.push({ id: m.id, message: "number must be an integer 01–98" });
    }
    if (m.number === 0 || m.number === 99) {
      errors.push({ id: m.id, message: "channels 00 and 99 are reserved" });
    }
    if (numbers.has(m.number)) {
      errors.push({ id: m.id, message: `duplicate channel number ${m.number}` });
    }
    numbers.add(m.number);

    if (m.sdk !== SDK_VERSION) {
      errors.push({ id: m.id, message: `incompatible sdk version ${String(m.sdk)}` });
    }
    if (m.title.trim().length === 0 || m.title.length > 24) {
      errors.push({ id: m.id, message: "title must be 1–24 characters" });
    }
    if (m.description.length > 160) {
      errors.push({ id: m.id, message: "description must be <=160 characters" });
    }
  }

  if (errors.length > 0) return { ok: false, errors };
  return {
    ok: true,
    ordered: [...manifests].sort((a, b) => a.number - b.number),
  };
}
