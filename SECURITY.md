# Security policy

Cleviewer v0.1 is a local-first browser application. It has no accounts,
telemetry, or mandatory network service.

## Reporting a vulnerability

Please use GitHub private vulnerability reporting for this repository.
Do not open a public issue for a suspected security problem. Include a
clear description, affected version, and reproduction steps.

## Security model

- Channel modules are trusted build-time code. The SDK is not a sandbox.
  Installing untrusted channel code is equivalent to running untrusted
  JavaScript in the app's origin.
- All P0 runtime assets are local. There is no runtime network dependency.
- No API keys or credentials are stored.
- The optional local bridge (P1) is out of scope until it can be made
  loopback-only, read-only, and free of shell interpolation.
- Physical deployment must use external video connections only. Never
  open CRT cabinets or modify high-voltage hardware.

See `docs/THREAT_MODEL.md` for the detailed model.

## Supported versions

Only the latest v0.1.x prerelease is supported during development.
