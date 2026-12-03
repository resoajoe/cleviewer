---
inclusion: always
---

# Cleviewer technical conventions

## Stack

- TypeScript strict mode, Vite, Canvas 2D, Web Audio. No UI framework.
- Node.js LTS for development and build. Static output, relative paths.
- Vitest for unit/integration; Playwright for browser smoke tests.
- Pin exact dependency versions and commit package-lock.json.

## Runtime rules

- Logical framebuffer is 320x240, 4:3, integer scaling, letterboxed.
- All channel drawing must respect `screen.safeArea()`.
- Only the active channel renders/animates/produces audio.
- Global input (guide, back, mute, volume, channel, digits) is handled
  before channel actions. Viewers must always be able to escape.
- Channels are trusted build-time modules. No eval, remote plugins, or
  arbitrary commands/URLs. The SDK is not a sandbox.
- Deterministic seeded PRNG; injected wall and monotonic clocks.
- Storage is namespaced, versioned, bounded JSON. No secrets.
- Audio starts only after a user gesture, is bounded, and stops on tune.

## Commands

```bash
npm run dev        # dev server
npm run build      # typecheck + static build
npm test           # unit/integration
npm run smoke      # Playwright (screenshots + perf)
npm run verify     # all of the above
```

## Code style

- Small modules with explicit types. No `any` unless unavoidable.
- No comments that restate code; explain constraints and tradeoffs.
- Tests must include negative cases and injected failures.
- Screenshots must come from running code, never generated mockups.
- Never fabricate hardware results. Label browser and simulated data.
