import { defineChannel } from "../sdk";
import { createRandom } from "../core/prng";

type Mode = "title" | "playing" | "paused" | "over";

interface Row {
  y: number;
  gapX: number;
  gapW: number;
  passed: boolean;
}

interface State {
  mode: Mode;
  playerX: number;
  playerY: number;
  rows: Row[];
  score: number;
  highScore: number;
  spawnIn: number;
  elapsed: number;
  run: number;
  random: () => number;
}

const PLAYER_W = 9;
const PLAYER_H = 6;
const ROW_H = 8;
const STEP_MS = 1000 / 60;

export function createInitialState(seed: number, highScore: number): State {
  return {
    mode: "title",
    playerX: 160 - PLAYER_W / 2,
    playerY: 190,
    rows: [],
    score: 0,
    highScore,
    spawnIn: 0,
    elapsed: 0,
    run: 0,
    random: createRandom(seed),
  };
}

export default defineChannel({
  id: "arcade",
  number: 4,
  title: "THE ARCADE",
  description: "Star Dodger. One ship, no brakes.",
  sdk: 1,
  create(ctx) {
    const stored = ctx.storage.get<number>("highScore", 0);
    const state = createInitialState(ctx.seed, Number.isFinite(stored) ? stored : 0);
    let accumulator = 0;
    let lastArea = { x: 26, y: 19, w: 268, h: 202 };

    function resetRun(): void {
      state.run += 1;
      state.random = createRandom((ctx.seed + state.run * 7919) >>> 0);
      state.rows = [];
      state.score = 0;
      state.spawnIn = 0;
      state.elapsed = 0;
      state.playerX = lastArea.x + lastArea.w / 2 - PLAYER_W / 2;
      state.playerY = lastArea.y + lastArea.h - 24;
      state.mode = "playing";
    }

    function spawnRow(): void {
      const gapW = Math.max(44, 74 - Math.floor(state.score / 40));
      const margin = 8;
      const range = Math.max(1, lastArea.w - gapW - margin * 2);
      const gapX = lastArea.x + margin + Math.floor(state.random() * range);
      state.rows.push({ y: lastArea.y + 22, gapX, gapW, passed: false });
    }

    function update(stepMs: number): void {
      if (state.mode !== "playing") return;
      state.elapsed += stepMs;
      state.playerX = Math.max(lastArea.x, Math.min(lastArea.x + lastArea.w - PLAYER_W, state.playerX));
      state.playerY = Math.max(
        lastArea.y + lastArea.h * 0.35,
        Math.min(lastArea.y + lastArea.h - PLAYER_H - 2, state.playerY),
      );

      const fallSpeed = 38 + Math.min(80, state.score * 1.2);
      for (const row of state.rows) row.y += (fallSpeed * stepMs) / 1000;

      state.spawnIn -= stepMs;
      if (state.spawnIn <= 0) {
        spawnRow();
        state.spawnIn = Math.max(420, 900 - state.score * 4);
      }

      for (const row of state.rows) {
        if (!row.passed && row.y > state.playerY + PLAYER_H) {
          row.passed = true;
          state.score += 10;
        }
        const verticalOverlap = state.playerY < row.y + ROW_H && state.playerY + PLAYER_H > row.y;
        if (!verticalOverlap) continue;
        const insideGap =
          state.playerX >= row.gapX && state.playerX + PLAYER_W <= row.gapX + row.gapW;
        if (!insideGap) {
          state.mode = "over";
          if (state.score > state.highScore) {
            state.highScore = state.score;
            ctx.storage.set("highScore", state.highScore);
          }
        }
      }
      state.rows = state.rows.filter((row) => row.y < lastArea.y + lastArea.h + ROW_H);
    }

    return {
      action(action) {
        if (action.type === "ok") {
          if (state.mode === "title" || state.mode === "over") resetRun();
          else if (state.mode === "playing") state.mode = "paused";
          else if (state.mode === "paused") state.mode = "playing";
          return;
        }
        if (state.mode !== "playing") return;
        const step = 14;
        if (action.type === "left") state.playerX -= step;
        if (action.type === "right") state.playerX += step;
        if (action.type === "up") state.playerY -= step;
        if (action.type === "down") state.playerY += step;
        state.playerX = Math.max(lastArea.x, Math.min(lastArea.x + lastArea.w - PLAYER_W, state.playerX));
        state.playerY = Math.max(
          lastArea.y + lastArea.h * 0.35,
          Math.min(lastArea.y + lastArea.h - PLAYER_H - 2, state.playerY),
        );
      },
      render(frame) {
        const { screen } = ctx;
        lastArea = screen.safeArea();
        accumulator += frame.deltaMs;
        while (accumulator >= STEP_MS) {
          update(STEP_MS);
          accumulator -= STEP_MS;
        }
        screen.clear("ink");
        screen.text(lastArea.x, lastArea.y, "STAR DODGER", "mint");
        screen.text(lastArea.x + lastArea.w - 8 * 10, lastArea.y, `HI ${state.highScore}`, "amber");

        for (const row of state.rows) {
          const y = Math.round(row.y);
          screen.rect(lastArea.x, y, row.gapX - lastArea.x, ROW_H, "coral");
          const rightStart = row.gapX + row.gapW;
          screen.rect(rightStart, y, lastArea.x + lastArea.w - rightStart, ROW_H, "coral");
        }

        if (state.mode !== "title") {
          screen.rect(Math.round(state.playerX), Math.round(state.playerY), PLAYER_W, PLAYER_H, "cream");
          screen.rect(Math.round(state.playerX) + 3, Math.round(state.playerY) - 2, 3, 2, "sky");
        }

        if (state.mode === "playing") {
          screen.text(lastArea.x, lastArea.y + 14, `SCORE ${state.score}`, "ice");
        } else if (state.mode === "title") {
          screen.text(lastArea.x + 24, lastArea.y + 64, "STAR DODGER", "cream", 2);
          screen.text(lastArea.x + 24, lastArea.y + 92, "ARROWS TO FLY", "ice");
          screen.text(lastArea.x + 24, lastArea.y + 108, "OK TO LAUNCH", "amber");
          screen.text(lastArea.x + 24, lastArea.y + 130, `HIGH ${state.highScore}`, "slate");
        } else if (state.mode === "paused") {
          screen.text(lastArea.x + 24, lastArea.y + 80, "PAUSED", "cream", 2);
          screen.text(lastArea.x + 24, lastArea.y + 108, "OK TO RESUME", "amber");
        } else {
          screen.text(lastArea.x + 24, lastArea.y + 72, "GAME OVER", "coral", 2);
          screen.text(lastArea.x + 24, lastArea.y + 100, `SCORE ${state.score}  HIGH ${state.highScore}`, "ice");
          screen.text(lastArea.x + 24, lastArea.y + 120, "OK TO FLY AGAIN", "amber");
        }
      },
      deactivate() {
        if (state.mode === "playing") state.mode = "paused";
      },
    };
  },
});

export type ArcadeState = State;
