# Contributing to Cleviewer

Thanks for helping old screens live longer.

## Ground rules

- Keep the runtime small and understandable. No frameworks or services
  without a measured reason.
- No telemetry, accounts, trackers, or mandatory cloud.
- No third-party media unless the license is documented and compatible.
- Channels are trusted code. Do not add dynamic loaders, eval, or remote
  executable plugins.
- Preserve the 320x240 logical canvas and safe-area behavior.
- Be honest in docs: do not claim hardware support, performance, or
  accessibility that was not measured.

## Development

```bash
npm install
npm run dev        # local dev server
npm test           # unit/integration tests
npm run smoke      # Playwright browser tests
npm run verify     # typecheck + tests + build + smoke
```

Add tests with new behavior. Negative tests are expected: invalid
manifests, broken channels, bad storage, and malformed input must not
break the guide.

## Pull requests

- Keep changes focused and describe the user-visible effect.
- Update the relevant spec and docs when behavior changes.
- Add or update acceptance evidence in `docs/VERIFICATION.md`.
- Run `npm run verify` before opening a PR.
- For new channels, include the manifest, a screenshot from the running
  app, and a short note on controls and state.

## Channel ideas

Channels should feel like stations, not apps. Prefer wall-clock-derived
state, deterministic seeds, short interactions, and legibility at CRT
distance.
