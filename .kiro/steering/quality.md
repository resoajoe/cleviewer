---
inclusion: always
---

# Cleviewer quality bar

## Testing

- Every P0 requirement maps to a test or a documented manual procedure.
- Include property-based tests for PRNG, parsers, manifests, and layout.
- Include negative tests: invalid manifests, duplicate channels,
  incompatible settings, thrown render errors, corrupt storage.
- Browser smoke tests must assert behavior, not only screenshots.
- Record actual commands and results in docs/VERIFICATION.md.

## Performance and resources

- Target 30 FPS for animated channels on the reference Pi 4. Do not
  promise 60 FPS.
- Only the active channel does work. Measure tune latency, frame time,
  memory, and teardown behavior; report method and environment.
- No leaked timers, listeners, or audio voices after tuning.

## Accessibility

- Keyboard-only operation and visible focus.
- Semantic HTML companion UI for guide/settings and an accessible label
  for the canvas.
- Never use color as the only indicator.
- Reduced-motion and high-contrast profiles.
- No intentional flashing. No autoplay audio.
- Do not claim WCAG compliance without an audit.

## Honesty

- Simulated values must be labeled simulated.
- Browser results are not Pi results.
- Human listening, visual, and hardware checks are manual gates; never
  simulate their approval.
- If a number is unknown, write "unknown" and explain how to measure it.
