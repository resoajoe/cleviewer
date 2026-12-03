---
inclusion: always
---

# Cleviewer repository structure

```text
src/
  sdk/         Public channel contract (versioned)
  core/        Runtime, scheduler, tuner, lifecycle, seeded PRNG
  display/     Framebuffer, palette, bitmap font
  input/       Normalized actions, keyboard map, on-screen remote
  audio/       Managed Web Audio synth
  storage/     Namespaced local storage + memory implementation
  ui/          Runtime-owned guide and settings views
  channels/    Built-in reference channels
  main.ts      Browser entry/composition root
examples/      SDK quickstart channel (registered in the demo)
tests/         Unit/integration tests and Playwright smoke tests
docs/          SDK, decisions, verification, compatibility, threat model
deploy/        Static hosting and kiosk guidance
.kiro/         Steering and feature specs
```

Rules:
- `src/sdk` is the public entry point. Keep it stable and versioned.
- Channels must depend on `sdk`, not on runtime internals.
- Guide and settings are runtime-owned shell views, not SDK channels.
- One logical framebuffer and one scheduler.
- New top-level directories require a documented reason.
