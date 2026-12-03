# Reference channel design

## Shared rules

- Each channel is a trusted module under `src/channels/` using only the
  SDK context.
- Derive "always on" state from `frame.wallTime` or a stable seed; never
  restart identically on tune.
- Use `ctx.signal` for any async work.
- Keep essential content inside `screen.safeArea()`.

## Current channels

- `clock.ts`: local time, date, day progress. Uses `wallTime`.
- `observatory.ts`: date-seeded star field; moon phase from a documented
  Julian-date approximation, explicitly labeled illustration.

## Planned P0 channels

- `jukebox.ts`: seeded note patterns through `ctx.audio`; spectrum from
  the same note schedule, not microphone input.
- `arcade.ts`: one complete original game. Fixed timestep inside the
  runtime frame, bounded state, pause on deactivate, local high score via
  `ctx.storage`.
- `gallery.ts`: seeded compositions and slow palette drift with
  reduced-motion support.

## P1 channels

- `lab.ts`: displays only real bridge metrics; browser build must label
  simulated fixture values unmistakably.
- `bulletin.ts`: user-configured provider with source and stale labels;
  no mandatory key or fetch.
