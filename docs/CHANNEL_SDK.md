# Channel SDK v0.1

## Trust boundary

A channel is a trusted TypeScript module compiled into the application. The
SDK is a convenience API, **not a security sandbox**. Channels share an origin
with the runtime and can access browser APIs directly. Only install channel
code you have reviewed. Downloaded or untrusted channel execution is out of
scope for v0.1.

## Quickstart

1. Copy `examples/hello-channel.ts` to `src/channels/my-channel.ts`.
2. Change `id`, `number` (01–98), `title`, `description`, and `create()`.
3. Register it in `src/main.ts`:

```ts
import myChannel from "./channels/my-channel";
// ...
channels: [clock, observatory, myChannel],
```

4. Run `npm run dev` and tune with the digits.

The example file is 19 nonblank lines including imports, which satisfies the
under-30-line target. Measure with:

```bash
grep -cve '^\s*$' examples/hello-channel.ts
```

## Manifest

| Field | Rule |
|---|---|
| `id` | Lowercase kebab-case, 1–32 chars, unique |
| `number` | Integer 01–98, unique. 00 and 99 are reserved |
| `title` | 1–24 chars |
| `description` | Up to 160 chars |
| `sdk` | Must equal `SDK_VERSION` (currently 1) |

Invalid manifests fail at startup. Duplicate ids or numbers are never
silently replaced.

## Runtime context

`create(ctx)` receives:

- `ctx.screen`: drawing primitives and `safeArea()`.
- `ctx.input.drain()`: normalized actions since the previous frame.
- `ctx.audio`: managed synthesized voices; silent until a user gesture.
- `ctx.storage`: channel-namespaced, versioned, bounded JSON.
- `ctx.data.provider(id)`: read-only registered data providers.
- `ctx.seed`: deterministic seed derived from the channel id.
- `ctx.signal`: aborted when the channel is deactivated. Cancel async work.

## Channel instance

- `render(frame)`: required. Draw one frame. Use `frame.wallTime` for the
  wall clock, `frame.monoMs` and `frame.deltaMs` for animation, `tick` for
  frame count.
- `action(action)`: optional normalized input not consumed by global
  controls (guide, back, mute, volume, channel up/down, digits).
- `activate()` / `deactivate()`: optional focus lifecycle.
- `dispose()`: optional final cleanup.

## Rules

- Only the active channel renders; do not create background timers.
- Keep all drawing inside `ctx.screen.safeArea()`.
- Do not store large data. Storage is for small preferences and scores.
- Global controls always work; a channel cannot trap the viewer.
- Use deterministic seeds and injected time for repeatable behavior.

## Stable surfaces

The runtime-owned guide (CH 00) and settings (CH 99) are not SDK channels.
They are part of the shell. Third-party channels cannot tune the TV or
change settings directly.
