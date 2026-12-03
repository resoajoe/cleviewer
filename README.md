# cleviewer

**Every screen deserves a second life.**

Cleviewer is a programmable, remote-first television environment for old
screens. A television becomes a set of interactive software channels: a
clock, a procedural observatory, an original arcade game, a generative
jukebox, and whatever you build next. The same channel runs in a browser demo
and on a Raspberry Pi connected to a real television.

It borrows the interaction grammar of television. It is not a media playlist,
a smart-TV dashboard, a kernel, a broadcast transmitter, or an implementation
of broadcast teletext.

> **Status: v0.1 browser candidate.** The complete P0 channel lineup runs in
> the browser: guide, clock, observatory, jukebox, arcade, gallery, settings,
> and an SDK example. The P1 loopback telemetry bridge and THE LAB channel are
> implemented. Raspberry Pi appliance packaging and physical display tests
> remain unverified.

---

## Try it in 30 seconds

```bash
git clone https://github.com/resoajoe/cleviewer.git
cd cleviewer
npm install
npm run dev
```

Open the printed local URL. Use arrows, Enter, digits (for example `01`),
Esc for the guide, PageUp/PageDown to change channels, `M` to mute, and
`+`/`-` for volume. An on-screen remote is included.

No account, API key, cloud service, or network connection is needed after
install.

## Make a channel

A channel is a TypeScript module. This complete example is 19 nonblank lines:

```ts
import { defineChannel } from "../src/sdk";

export default defineChannel({
  id: "hello",
  number: 42,
  title: "HELLO WORLD",
  description: "A channel made in under thirty lines.",
  sdk: 1,
  create(ctx) {
    return {
      render(frame) {
        ctx.screen.clear("ink");
        ctx.screen.text(24, 32, "HELLO, TELEVISION!", "cream", 2);
        ctx.screen.text(24, 64, frame.wallTime.toISOString().slice(11, 19), "mint");
        ctx.screen.text(24, 88, "THIS CHANNEL IS YOURS.", "amber");
      },
    };
  },
});
```

Copy `examples/hello-channel.ts`, change the manifest, and register the module
in `src/main.ts`. See [docs/CHANNEL_SDK.md](docs/CHANNEL_SDK.md) for the full
API and the exact steps. Channels are trusted build-time code, not a sandbox.

## What works today

- 320x240 logical framebuffer, curated 16-color palette, original bitmap font
- Integer scaling with letterboxing, 4:3 preserved, configurable overscan
- Runtime-owned guide (CH 00), settings and calibration grid (CH 99)
- Channels: CLOCK (01), OBSERVATORY (02), JUKEBOX (03), ARCADE (04),
  GALLERY (05), THE LAB (06), and the HELLO WORLD example (42)
- Skippable original station ident; no flashing
- Synthesized audio with gesture gating, master mute, and bounded voices
- Keyboard and on-screen remote through one normalized input API
- Channel lifecycle: only the active channel renders; tuning tears down the
  previous channel and recovers to the guide on errors
- Idle dimming, reduced motion, input help, config export/reset
- Seeded deterministic PRNG, injected clocks, namespaced local storage
- Optional loopback read-only telemetry bridge; browser demo labels
  simulated values unmistakably
- Unit, property-based, soak, bridge, and Playwright browser tests

## Commands

```bash
npm run dev        # local development
npm run build      # typecheck + static production build
npm test           # unit and integration tests
npm run typecheck  # TypeScript only
npm run smoke      # Playwright browser tests + screenshots + perf capture
npm run capture    # record the 15-second demo video
npm run bridge     # loopback static server + read-only /api/status
npm run verify     # all of the above
```

## Hardware

Raspberry Pi 4 Model B with Raspberry Pi OS and Chromium kiosk is the first
physical reference target. HDMI is the simplest path. Composite output
requires a compatible cable or an external HDMI-to-composite converter and
the correct NTSC/PAL standard. A real CRT test is required before claiming
tested CRT compatibility; none has been performed yet.

See [docs/COMPATIBILITY.md](docs/COMPATIBILITY.md) for the exact matrix and
[deploy/](deploy/) for the deployment guide.

## Project documents

- [Channel SDK](docs/CHANNEL_SDK.md)
- [Decisions](docs/DECISIONS.md)
- [Verification](docs/VERIFICATION.md)
- [Compatibility](docs/COMPATIBILITY.md)
- [Threat model](docs/THREAT_MODEL.md)
- [Credit log](docs/CREDIT_LOG.md)
- [Contributing](CONTRIBUTING.md)
- [Security policy](SECURITY.md)
- [Changelog](CHANGELOG.md)

## License

Original Cleviewer software is licensed under Apache-2.0. See
[LICENSE](LICENSE), [NOTICE](NOTICE), and
[docs/DEPENDENCIES.md](docs/DEPENDENCIES.md). No third-party media is used.
