# Public release design

## Artifacts

- Source repository with lockfile and CI workflow.
- Static `dist/` build, reproducible from source.
- Screenshots and a short capture from the running app.
- Documentation set listed in the release requirements.

## Versioning

- Semantic versioning. Current target: 0.1.0.
- SDK manifest version is independent (`sdk: 1`) and validated at startup.

## CI

`.github/workflows/ci.yml` runs typecheck, unit tests, build, and
Playwright smoke tests on every push/PR. It does not publish, deploy,
or handle secrets.

## Release process (owner-gated)

1. Run `npm run verify` locally and in CI.
2. Update CHANGELOG and docs/VERIFICATION.md with actual results.
3. Confirm license and asset inventory.
4. Owner authorizes tag, release artifacts, and any hosting/DNS change.
5. Never publish without that authorization.
