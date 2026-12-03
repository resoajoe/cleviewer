# Core runtime design

## Components

- `sdk/index.ts`: manifest, context, screen, input, audio, storage and data
  interfaces; `defineChannel`; manifest validation.
- `core/runtime.ts`: tuner, station registry, global controls, scheduler,
  channel lifecycle, error recovery.
- `display/`: framebuffer, palette profiles, original bitmap font.
- `input/`: keyboard map, queue, on-screen remote.
- `audio/`: managed Web Audio synth.
- `storage/`: namespaced localStorage plus memory implementation.
- `ui/`: runtime-owned guide and settings.

## Lifecycle

`tune(station)` resolves the target, tears down the active channel (stop
audio, deactivate, abort, dispose), creates a fresh AbortController and
context, calls `create`, then `activate`. Generation IDs make stale async
callbacks harmless.

The scheduler calls `step(delta)` once per animation frame. Delta is clamped
to 100 ms. Only the active channel renders. Guide and settings are shell
views and are rendered by the runtime itself.

## Input order

1. Global controls (guide, back, mute, volume, channel up/down, digits).
2. Built-in view actions (guide/settings).
3. Active channel actions.

Digits accumulate into a two-digit buffer with a 900 ms single-digit
timeout.

## Error handling

Any render/action exception is caught, reported, and returns the viewer to
the guide. Teardown errors are swallowed so tuning always succeeds.
