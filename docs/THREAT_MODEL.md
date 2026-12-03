# Threat model (v0.1)

## Assets

- User preferences, scores, and channel state in browser local storage.
- The integrity of the channel experience and the host browser.
- The user's attention: no unexpected network access or noise.

## Trust boundaries

1. **Channel modules are trusted code.** They are compiled into the app at
   build time and run in the same origin. The SDK is not a sandbox.
2. **The runtime and shell are trusted.** They own global input, tuning,
   settings, audio, and storage.
3. **Local storage is untrusted input.** Corrupt or incompatible values are
   parsed defensively and fall back to defaults.
4. **Data providers (P1) are untrusted.** Responses must be validated before
   a channel sees them; unsupported temperature is unknown, not fabricated.
5. **Network is untrusted.** P0 runtime makes no external requests.

## Threats and mitigations

| Threat | Mitigation |
|---|---|
| Malicious third-party channel code | Build-time review only; no dynamic loading or eval. Documented trust boundary |
| Buggy channel freezes or throws | Render errors recover to guide; lifecycle dispose and abort; global controls always reachable |
| Channel leaks timers/listeners/audio | Runtime-owned scheduler; one active channel; teardown on tune; `AbortSignal` |
| Storage corruption or quota abuse | Versioned namespace, size caps, try/catch fallback; no secrets stored |
| Audio autoplay or loud output | Audio starts only after user gesture; master gain, mute, bounded voices, stop on tune |
| Unexpected network/privacy leak | No telemetry, accounts, analytics, or external runtime dependencies; network interception test planned |
| XSS through text rendering | Canvas rendering uses a bitmap font, not HTML; shell DOM uses textContent |
| Physical/electrical harm | External video connections only; no CRT cabinet opening; no RF transmission |
| Privileged helper abuse | Bridge is loopback-only, read-only, no shell; static path traversal rejected |
| Telemetry spoofing | Browser fixture is always labeled SIMULATED; bridge responses validated against schema |

## Out of scope for v0.1

- Untrusted channel sandboxing or marketplace.
- DRM, accounts, cloud sync, remote Internet control.
- Protection against a compromised browser, OS, or physical attacker.

## Reporting

See `SECURITY.md`.
