import type { Audio, AudioVoice } from "../sdk";

const MAX_VOICES = 8;
const MASTER_GAIN = 0.2;

/**
 * Tiny managed Web Audio synth. Audio is disabled until a real user gesture
 * enables it, satisfying browser autoplay policies. Voices are bounded and
 * can all be stopped instantly on channel changes.
 */
export class SynthAudio implements Audio {
  private context: AudioContext | null = null;
  private master: GainNode | null = null;
  private voices = new Set<AudioVoice>();
  private _enabled = false;
  private _muted = false;
  private _volume = 0.7;

  get enabled(): boolean {
    return this._enabled && !this._muted;
  }

  get muted(): boolean {
    return this._muted;
  }

  get volume(): number {
    return this._volume;
  }

  /** Must be called from a user gesture (click/keydown). */
  enable(): void {
    if (!this.context) {
      const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return;
      this.context = new Ctor();
      this.master = this.context.createGain();
      this.master.gain.value = this._muted ? 0 : this._volume * MASTER_GAIN;
      this.master.connect(this.context.destination);
    }
    if (this.context.state === "suspended") void this.context.resume();
    this._enabled = true;
  }

  setMuted(muted: boolean): void {
    this._muted = muted;
    this.applyGain();
  }

  setVolume(volume: number): void {
    this._volume = Math.min(1, Math.max(0, volume));
    this.applyGain();
  }

  private applyGain(): void {
    if (!this.master) return;
    this.master.gain.value = this._muted ? 0 : this._volume * MASTER_GAIN;
  }

  tone(options: {
    frequency: number;
    durationMs: number;
    type?: "square" | "triangle" | "sine";
    gain?: number;
    whenMs?: number;
  }): AudioVoice | null {
    if (!this.enabled || !this.context || !this.master) return null;
    if (this.voices.size >= MAX_VOICES) return null;

    const ctx = this.context;
    const startAt = ctx.currentTime + Math.max(0, options.whenMs ?? 0) / 1000;
    const duration = Math.min(4, Math.max(0.01, options.durationMs / 1000));
    const peak = Math.min(0.5, Math.max(0, options.gain ?? 0.2));

    const oscillator = ctx.createOscillator();
    oscillator.type = options.type ?? "square";
    oscillator.frequency.setValueAtTime(Math.max(20, options.frequency), startAt);

    const envelope = ctx.createGain();
    envelope.gain.setValueAtTime(0, startAt);
    envelope.gain.linearRampToValueAtTime(peak, startAt + 0.01);
    envelope.gain.setValueAtTime(peak, startAt + Math.max(0.01, duration - 0.03));
    envelope.gain.linearRampToValueAtTime(0, startAt + duration);

    oscillator.connect(envelope);
    envelope.connect(this.master);
    oscillator.start(startAt);
    oscillator.stop(startAt + duration + 0.02);

    const voice: AudioVoice = {
      stop: () => {
        try {
          oscillator.stop();
        } catch {
          // Already stopped.
        }
        this.voices.delete(voice);
      },
    };
    this.voices.add(voice);
    oscillator.onended = () => this.voices.delete(voice);
    return voice;
  }

  stopAll(): void {
    for (const voice of [...this.voices]) voice.stop();
    this.voices.clear();
  }

  get activeVoiceCount(): number {
    return this.voices.size;
  }
}

/** Silent audio implementation for tests and unsupported hosts. */
export class SilentAudio implements Audio {
  readonly enabled = false;
  tone(): AudioVoice | null {
    return null;
  }
  stopAll(): void {}
}
