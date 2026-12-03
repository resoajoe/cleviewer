# Changelog

All notable changes to Cleviewer are recorded here. The format follows
Keep a Changelog, and the project uses semantic versioning.

## [0.1.0] — Unreleased

### Added

- Static TypeScript/Vite runtime with a 320x240 Canvas 2D framebuffer.
- Original 16-color palette, four palette profiles, and original 8x8
  bitmap font with safe fallback.
- Runtime-owned guide (CH 00), settings and calibration grid (CH 99).
- Channels: THE CLOCK (CH 01), THE OBSERVATORY (CH 02), and the
  HELLO WORLD SDK example (CH 42).
- Normalized keyboard and on-screen remote input; global guide, back,
  mute, volume, channel and digit controls.
- Channel lifecycle with deterministic seeded PRNG, injected clocks,
  namespaced storage, error recovery to guide, and bounded audio voices.
- Unit, property-based, runtime, and Playwright browser tests.
- Reference screenshots and browser performance capture.
- Documentation: SDK, decisions, verification, compatibility, threat
  model, dependencies, credit log.
- `.kiro` steering and feature specs.

### Not yet included

- Remaining P0 channels (Jukebox, Arcade, Gallery).
- Raspberry Pi kiosk packaging and physical hardware validation.
- P1 local status bridge and data channel.
