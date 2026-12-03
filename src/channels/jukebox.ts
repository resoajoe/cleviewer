import { defineChannel, type ChannelContext } from "../sdk";
import { createRandom } from "../core/prng";

const SCALES = [
  [0, 3, 5, 7, 10, 12, 15, 17],
  [0, 2, 4, 7, 9, 12, 14, 16],
  [0, 3, 7, 10, 12, 15, 19, 22],
] as const;

const PRESETS = ["MIDNIGHT FM", "NEON DRIVE", "SOFT STATIC"] as const;

interface State {
  preset: number;
  bpm: number;
  step: number;
  nextNoteMono: number;
  bars: number[];
  random: () => number;
}

function makeState(seed: number): State {
  return {
    preset: 0,
    bpm: 96,
    step: 0,
    nextNoteMono: 0,
    bars: new Array<number>(16).fill(0),
    random: createRandom(seed),
  };
}

export default defineChannel({
  id: "jukebox",
  number: 3,
  title: "THE JUKEBOX",
  description: "Original synthesized notes, no samples.",
  sdk: 1,
  create(ctx) {
    const state = makeState(ctx.seed);
    let reduceMotion = false;
    void ctx.data.provider("settings")?.read().then((value) => {
      if (isSettings(value)) reduceMotion = value.reduceMotion;
    });

    const api = {
      state,
      noteAt(stepIndex: number): { frequency: number; gain: number } {
        const scale = SCALES[state.preset % SCALES.length] ?? SCALES[0];
        const pattern = [0, 2, 4, 2, 6, 4, 2, 1, 0, 2, 4, 7, 4, 2, 1, 2];
        const degree = pattern[stepIndex % pattern.length] ?? 0;
        const octave = stepIndex % 32 < 16 ? 0 : 12;
        const semis = (scale[degree % scale.length] ?? 0) + octave;
        const frequency = 110 * 2 ** (semis / 12);
        const gain = 0.12 + (stepIndex % 4 === 0 ? 0.08 : 0);
        return { frequency, gain };
      },
    };

    return {
      activate() {
        state.nextNoteMono = 0;
        state.step = 0;
      },
      action(action) {
        if (action.type === "up" || action.type === "down") {
          const dir = action.type === "up" ? 1 : -1;
          state.preset = (state.preset + dir + PRESETS.length) % PRESETS.length;
          state.random = createRandom(ctx.seed + state.preset * 997);
        } else if (action.type === "left") {
          state.bpm = Math.max(56, state.bpm - 8);
        } else if (action.type === "right") {
          state.bpm = Math.min(168, state.bpm + 8);
        }
      },
      render(frame) {
        const { screen } = ctx;
        const area = screen.safeArea();
        screen.clear("night");
        screen.text(area.x, area.y, "THE JUKEBOX", "mint");
        screen.text(area.x + area.w - 8 * 12, area.y, PRESETS[state.preset] ?? "", "amber");

        // Schedule ahead about one frame so notes stay steady. If the tab
        // slept, skip missed notes instead of bursting them all at once.
        if (state.nextNoteMono === 0 || state.nextNoteMono < frame.monoMs - 500) {
          state.nextNoteMono = frame.monoMs;
        }
        const stepMs = 60000 / state.bpm / 2;
        let guard = 0;
        while (state.nextNoteMono < frame.monoMs + 80 && guard < 16) {
          guard += 1;
          const note = api.noteAt(state.step);
          if (ctx.audio.enabled) {
            ctx.audio.tone({
              frequency: note.frequency,
              durationMs: stepMs * 0.9,
              type: state.preset === 2 ? "sine" : state.preset === 1 ? "triangle" : "square",
              gain: note.gain,
              whenMs: Math.max(0, state.nextNoteMono - frame.monoMs),
            });
          }
          state.bars[state.step % state.bars.length] = 1;
          state.step += 1;
          state.nextNoteMono += stepMs;
        }

        // Spectrum: decays each frame unless reduced motion is requested.
        const decay = reduceMotion ? 0.02 : 0.08;
        const baseY = area.y + area.h - 34;
        const barWidth = Math.floor(area.w / state.bars.length);
        for (let i = 0; i < state.bars.length; i++) {
          state.bars[i] = Math.max(0, (state.bars[i] ?? 0) - decay);
          const height = Math.round((state.bars[i] ?? 0) * 56);
          if (height > 0) {
            screen.rect(area.x + i * barWidth + 1, baseY - height, barWidth - 2, height, i % 2 === 0 ? "mint" : "sky");
          }
        }

        screen.text(area.x, area.y + 22, `TEMPO ${state.bpm}`, "ice");
        screen.text(area.x, baseY + 12, "UP/DOWN STATION  LEFT/RIGHT TEMPO", "slate");
        const sound = ctx.audio.enabled ? "M MUTE" : "SOUND OFF - PRESS ANY KEY";
        screen.text(area.x, baseY + 22, sound, ctx.audio.enabled ? "slate" : "amber");
      },
      deactivate() {
        ctx.audio.stopAll();
      },
      dispose() {
        ctx.audio.stopAll();
      },
    };
  },
});

function isSettings(value: unknown): value is { reduceMotion: boolean } {
  return typeof value === "object" && value !== null && "reduceMotion" in value;
}

// Exported for tests.
export { makeState, PRESETS, SCALES };
export type JukeboxContext = ChannelContext;
