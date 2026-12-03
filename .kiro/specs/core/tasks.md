# Core runtime tasks

## Done (Stage 0)

- [x] SDK v1 contract and manifest validation (R01, R02, R11)
- [x] Framebuffer with safe area, palette profiles, original font (R05)
- [x] Seeded PRNG and injected clocks (R10)
- [x] Runtime tuner, global controls, lifecycle, recovery (R02–R04, R11)
- [x] Guide, settings and calibration grid (R03, R05)
- [x] Keyboard and on-screen remote (R03)
- [x] Namespaced storage with memory implementation (R11)
- [x] Example channel within 30 nonblank lines (R12)
- [x] Unit, property and runtime tests
- [x] Playwright smoke tests and screenshots

## Next

- [ ] 1000 randomized tune soak with heap/listener/voice assertions (R04)
- [ ] Network interception test for zero external requests (R08)
- [ ] Event-to-first-drawn-frame tune latency measurement (R06)
- [ ] Two-hour soak, accelerated and wall-clock (R07)
- [ ] Clean-clone install verification in CI (R01)
- [ ] Full text wrapping/clipping and pixel/layout tests (R05)
