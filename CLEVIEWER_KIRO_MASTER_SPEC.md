# Cleviewer — Kiro master engineering specification

**Product name:** Cleviewer (brand styling: `cleviewer`)  
**Project home:** https://cleviewer.com/ (owner-controlled domain; deployment not yet verified)  
**Tagline:** Every screen deserves a second life.  
**Release objective:** v0.1, public open-source repository, browser demo, and Raspberry Pi appliance installation.  
**Budget:** approximately 4,000 Kiro credits, using Amazon Ergo when available.  
**License:** Apache-2.0 for original software; explicitly documented compatible licenses for assets and dependencies.  
**Status:** Proposed design and acceptance targets, not an implemented or tested product.

## 1. Mission

Give existing displays a second useful life, starting with vintage televisions as the flagship. Build a programmable, remote-first television environment with the charm of 1980s consumer electronics and the capabilities of contemporary computing. A television becomes a collection of interactive software channels, not another streaming menu or a web dashboard squeezed onto a small screen.

The flagship experience: connect a Raspberry Pi to a 1980s/1990s television via a compatible wired video connection; boot into a channel guide; change channels to see a clock, a computer's live status, a generative music station, a universe of procedural art, and a playable original game. A developer can make an additional channel in fewer than 30 lines of ordinary TypeScript and install it by rebuilding the channel pack. The identical channel should work in a browser demo and on the appliance.

The enduring contribution is a documented channel API, portable runtime, original reference channels and a repeatable compatibility test suite. No compulsory AI, account, subscription, analytics, cloud infrastructure, content feed, or expensive hardware.

Do not claim this is a new kernel, television firmware, broadcast transmitter, universal smart TV replacement or an implementation of broadcast teletext. Modern HDMI screens and external-host displays are natural extensions; native smart-TV/tablet builds and arbitrary web-app compatibility are outside v0.1. It is a user-space application environment running on an existing OS. It borrows the interaction grammar of television, not protected branding, visual assets, or content.

## 2. Prior art and boundaries

Read and acknowledge FieldStation42 (https://fieldstation42.com/), Retro TV (https://github.com/tsali/retro-tv), NostalgiaPi (https://github.com/WARGit/NostalgiaPi), Home Screens (https://homescreens.dev/docs/faq), PICO-8 (https://pico-8.com/) and actual teletext generation (https://www.raspberrypi.com/news/create-your-own-teletext-service/). These solve adjacent problems: media scheduling, signage, constrained game development, or broadcast text. Do not copy code or assets unless licensing permits and attribution is preserved. Our focus is a consistent, constrained, interactive channel platform with a reusable SDK and physical-display support. Re-evaluate the differentiation in the feasibility spike; do not assert absolute novelty.

Cleviewer is the owner-selected brand, and the owner reports already owning cleviewer.com. Use `cleviewer` for the repository, package naming convention and appliance identity; availability of individual namespaces and trademark clearance remain unverified. Do not change DNS, deploy to the domain, publish packages, create public repos or spend money without owner authorization.

## 3. Product experience and scope

The first run must be immediately delightful with no configuration. Show a brief original station ident (skippable; no flashing) followed by CH 00, a live channel guide. Tune using numbers, channel up/down, arrows, OK, Back, Guide, Mute, volume and fullscreen. Keyboard and on-screen remote are required; touch and USB keyboard-like remotes should work through the same normalized input API. No mouse or typing should be required to enjoy built-in channels. A physical TV's original tuner/remote cannot automatically control a Pi; document compatible USB HID remotes, optional HDMI-CEC and IR integrations separately. Do not claim support for mechanical TV dials unless actually demonstrated.

A channel feels like an always-existing station. Clock and art channels derive their position from wall-clock time or a stable seed rather than restarting identically on every tune. Games pause or save bounded state on departure; they do not run unseen. Use a monotonic clock for durations and frame scheduling. Separate channel focus and lifetime from logical station time. Rapid tuning must be satisfying: subtle synthetic tuning sound, clear station number and instant visual response. Provide quiet and reduced-motion modes. No forced noise, flicker, interlace effects or flashing.

### Brand and distribution

Use lowercase `cleviewer` in the wordmark and command/package identifiers, Cleviewer in prose. Primary tagline: Every screen deserves a second life. Secondary line: Turn on something new. Design an original visual identity that works both on a 1980s CRT and a modern display. Keep retro styling in the default channel experience rather than making artificial CRT distortion mandatory. A modern-display profile preserves the same logical canvas; do not stretch 4:3 graphics. The planned website is `https://cleviewer.com/` with a public landing page, a browser demo and SDK/install documentation. Use a static deployment with relative asset paths and no trackers. Do not assume legacy smart-TV/tablet browsers support the runtime; document compatibility and recommend an external host when needed. Do not change any existing website or DNS without owner approval.

### Release tiers

P0 (mandatory): runtime, guide, settings, remote controls, pixel renderer, font, channel lifecycle, first five user channels, local offline demo, documented Pi HDMI/composite deployment, SDK example and tests. P1 (only after P0 works): local telemetry bridge, optional data channel, phone remote pairing, more art/audio presets, additional game. P2 (separate future specs): untrusted downloadable cartridge sandbox, community catalog, local media playback, IR/CEC/GPIO adapters, full teletext, real OS image, more targets. No store, custom VM, kernel, distributed cloud, DRM, tuner firmware, public RF transmission, browser shell, arbitrary command runner or arbitrary URL launcher in v0.1.

### Reference channel lineup

| Channel | Name | Functional requirement | Priority |
|---|---|---|---|
| 00 | THE GUIDE | Channel list, descriptions, availability and direct tune | P0 |
| 01 | THE CLOCK | Beautiful time/date/calendar, timezone selector, optional chime off by default | P0 |
| 02 | THE OBSERVATORY | Procedural starfield and approximate moon phase with date and documented formula; distinguish illustration from real sky | P0 |
| 03 | THE JUKEBOX | Original seeded music and animated spectrum; synthesize notes rather than loop recordings; mute until user gesture enables audio | P0 |
| 04 | THE ARCADE | One original, genuinely playable remote-controlled game (e.g. navigate a little spacecraft through a changing maze); pause/resume, local scores | P0 |
| 05 | THE GALLERY | Generative art, seeded changing palettes and several compositions; dimming/motion controls | P0 |
| 06 | THE LAB | Real read-only CPU, memory, uptime, disk and optional device temperature from local bridge; browser demo must clearly label simulated values | P1 |
| 07 | THE BULLETIN | User-configured optional weather or RSS via constrained provider; stale-data and source labels; no mandatory key or fetch | P1 |
| 99 | SETTINGS | Overscan, display profiles, sound, motion, input help, idle/dim timeout, reset/export local config | P0 |

The hero demo is channel flipping: a 1980s display shows modern machine telemetry, original procedural music, living art and an interactive game. Browser demo remains compelling even if P1 is cut. Make one arcade game beautiful and complete before adding another. Do not promise meteorological or astronomical accuracy beyond validated inputs and formulas.

## 4. A small reference television specification

- Logical framebuffer: 320x240, 4:3. Integer-coordinate primitives; nearest-neighbor scaling for pixel art; preserve 4:3 with letter/pillarboxing. This is a design resolution, not a physical NTSC or PAL signal mode.
- Palette: original curated 16 or 32 colors; include high-contrast and monochrome profiles. Do not imitate proprietary system palettes exactly.
- Font: original readable bitmap glyphs, or explicitly compatible open font with notice; baseline 8x12 or similarly legible glyphs, avoid single-pixel high-frequency details on composite. Design title, body and large numeric treatments. Text wrapping and clipping tested. English first; fallback for unsupported characters, document character coverage.
- Safe area: configurable horizontal and vertical margins (default 8% each edge; adjustable 0–15%). Channel UI and guide respect safe area; a calibration grid shows edges and circle geometry. Test at simulated 4:3 and 16:9. Do not assume square physical pixels or zero overscan.
- Timing: target 30 frames/sec for animated channels, lower rates for static views; only active channel animates. Use elapsed time; clamp catch-up after sleep. Test 30 FPS on a real Pi 4 if available, record actual percentiles; no 60 FPS promise.
- Audio: optional Web Audio synthesis, bounded voices, envelope and gain, master mute, no clipping in test renders. Never autoplay around browser consent rules. No samples needed for initial music. Provide volume control even in guide.
- Accessibility: visible focus, keyboard-only operation, semantic HTML companion UI for guide/settings and accessible labels/status for canvas; color not sole indicator, high-contrast profile, reduce motion, no intentional rapid flashes, optional sound and dimming. Do not claim full WCAG compliance without audit.
- Real CRTs: use existing external video inputs, normal display settings, no opening CRT cabinets or modifications to high-voltage hardware. CRT burn-in mitigation (dim/blank timeout, optional shift and animated guide; no guarantee against burn-in). No over-the-air RF emission.

## 5. Architecture (default, revise only with evidence)

Use TypeScript, a lightweight build system (Vite), Canvas 2D and Web Audio. Avoid large UI frameworks and Electron unless a measured requirement justifies them. Standard DOM guide and remote controls can supplement the canvas. Node.js LTS for dev/build; static browser distribution; no server needed for P0 runtime. Prefer one workspace with `src/core`, `src/sdk`, `src/channels`, `src/display`, `src/input`, `src/audio`, `src/ui`, `src/storage`, `tests`, `examples`, `docs`, `deploy`. Extract a small reusable SDK entry point and version it. Use Vitest (or equivalent) and Playwright with pinned dependencies. Select versions after checking actual platform support; lockfile committed. Use npm scripts for dev, test, typecheck, build, preview, and smoke tests.

A minimal optional Node bridge in `bridge/` serves the same static assets locally and a narrow read-only system status API. Prefer typed provider data and standard OS APIs. Linux `/proc` data is sampled with documented units, CPU deltas, and timestamps; unsupported temperature stays unknown. No shell interpolation, external arbitrary URLs, host process control, unrestricted file access, camera or microphone permissions, or privileged daemon. Fixture provider matches real schema and is clearly marked simulated. Bridge default binds 127.0.0.1. If LAN control is implemented, explicit opt-in, authenticated pairing with revocable random credential, origin checks, rate limits, limited remote actions, no credentials in logs, document unencrypted LAN risks; no internet exposure. Leave it out if it cannot be made robust. Never require root for runtime.

### Channel SDK v0.1

Make a versioned declarative manifest with identifier, number (01–98 reserved for user channels), display title, description, sdk version, optional icon and requested data capabilities. Validate IDs/numbers, reject duplicates and incompatible versions, never silently replace a channel. CH 00 and 99 reserved. Explicit local registry imports built-in and user-authored modules at build time. No dynamic eval or downloaded executable plugins. TypeScript modules are trusted code in the same origin; the SDK is a convenience boundary, NOT a security sandbox. Document this conspicuously. Untrusted channel execution requires separate isolated design and security review later.

Suggested example, adjust signatures once and keep docs synced with tested code:

```ts
import { defineChannel } from "../sdk";

export default defineChannel({
  id: "hello", number: 42, title: "HELLO WORLD", sdk: 1,
  create(ctx) {
    return {
      render(frame) {
        ctx.screen.clear("ink");
        ctx.screen.text(24, 32, "HELLO, TELEVISION!", "cream");
        ctx.screen.text(24, 56, frame.wallTime.toISOString().slice(11,19), "mint");
      }
    };
  }
});
```

Core interfaces: `Screen` (clear, text, rect, line, sprite, safeArea), `InputAction` (up/down/left/right/ok/back/guide/digit/channelUp/channelDown/mute/volumeUp/volumeDown), `Frame` (monotonic time, delta, wall time), `Audio` (managed voices, mute, stop, envelopes), `Storage` (namespaced/versioned bounded JSON), `DataProvider` (typed, explicitly registered, read-only), `Channel` (create, render, optional action, activate, deactivate, dispose). Async work cancellable with AbortSignal; runtime guards stale callbacks using generation ID. Global controls handled before channel actions; allow escape from any channel. The host manages timers, event listeners and audio where possible. Channel failures display recovery screen and can return to guide. Synchronous malicious or buggy trusted code can still freeze browser; do not promise isolation. Browser reload/optional kiosk watchdog may recover, not a security boundary.

Define a deterministic seeded PRNG, injected wall and monotonic clocks for tests, isolated channel state and stable selection order. Store only small preferences and scores; corrupted or incompatible settings fall back gracefully. No service worker initially unless offline cache update and invalidation are fully tested. A locally served static build works with network disconnected; hosted browser demo only needs network for initial load, not promised cold-start offline unless tested.

### Data flow

```
keyboard / on-screen remote / optional paired remote
                 -> normalized actions -> tuner / channel lifecycle
                 -> active channel -> framebuffer / audio -> browser -> display
wall & monotonic clock -> runtime -> active channel
optional local provider -> validated data -> active channel
local settings -> renderer, input, sound and channel state
```

One visible canvas and one scheduler. Ensure only active channel creates rendering work and audio. No background streams for each channel. Implement profiling, teardown and error handling first-class, not as afterthoughts.

## 6. Hardware support and deployment

Browser demo (desktop Chrome/Chromium and Safari if verified) is the immediate distribution path. Raspberry Pi 4 Model B with Raspberry Pi OS and Chromium kiosk is the first physical reference target. HDMI is the simplest. Its 4-pole TRRS port supports composite video/stereo audio with a compatible Pi-wired AV cable; verify pinout and OS configuration against current official docs. Some OS versions require enabling composite and disabling HDMI; document exact tested setup and recovery, do not blindly edit boot config. Alternatively use an external powered HDMI-to-composite converter that supports the correct NTSC/PAL standard; quality, latency and aspect-ratio behavior vary. For antenna-only sets, an appropriate external wired RF modulator may be used according to its instructions; no antenna or over-the-air transmission. Don't claim compatibility without checking connectors, video standard and actual tested hardware. No need to modify the TV. Older Pi boards, Zero, Pi 5, other SBCs and Jetson are community/experimental targets until tested. Do not assume Pi Zero can run modern Chromium acceptably.

Use standard OS kiosk/autostart approaches, not a custom OS image. Offer transparent scripts with dry run, explicit user approval for system changes, uninstall/rollback, and no `curl | sudo sh`. No downloads or dependency installation without clear authorization in the build environment. Provide development launch, local static hosting, and kiosk guide with exact commands tested. Set graceful error when local server unavailable. Test loss of internet, power cycle, restart, audio permission and display calibration. Owner can use existing Mac for browser tests and Jetson for additional ARM64 experiments; Jetson results are not Pi results.

Official references: https://www.raspberrypi.com/products/raspberry-pi-4-model-b/specifications/ ; https://www.raspberrypi.com/documentation/computers/config_txt.html ; https://www.raspberrypi.com/tutorials/how-to-use-a-raspberry-pi-in-kiosk-mode/ .

## 7. Engineering proof and release gates

All numbers below are goals. Publish actual results, environment, commands, fixtures, and limitations. Never label simulated fixtures as hardware data. Do not claim support for hardware not exercised. Each P0 requirement should have a linked test or manual acceptance procedure.

| ID | Target / test |
|---|---|
| R01 | Fresh clone: documented npm install/build/test works from lockfile. Static demo starts with no account or API key. |
| R02 | Guide and 5 P0 content channels and settings functional; numeric tuning and wraparound work; invalid channel leaves user in a known state. |
| R03 | Test keyboard, pointer/touch remote and focus; guide/back/mute always reachable. |
| R04 | 1000 randomized tune operations, no leaked active timers/listeners/audio voices; measure heap where instrumentation supports it. |
| R05 | Guide and all channels fit 320x240 safe area; screenshot and pixel/layout checks at 4:3 and 16:9; human review at real CRT distance. |
| R06 | Tune response p95 goal <250ms on reference Pi 4; define event-to-first-drawn-frame and test at least 100 changes. Browser result reported separately. |
| R07 | 30 FPS target animated content on Pi 4; 2-hour soak, no crashes; report frame time p50/p95, process memory and CPU with method. Static channels use less work. |
| R08 | Offline local runtime with internet blocked; network interception test shows zero unexpected external requests. |
| R09 | Audio mute enforced across channels; no lingering notes after tune; user activation respected; offline synthesis peak below full scale. Musical quality manually rated, no claim of guaranteed originality for every phrase. |
| R10 | Same seed and injected time yield deterministic reference frames/event sequence; test time jumps, sleep and time zones. |
| R11 | Invalid manifests, duplicate numbers, incompatible settings, thrown render errors and rejected provider responses do not break guide. |
| R12 | SDK quickstart: independently add hello channel with <=30 nonblank lines of channel code, excluding imports/setup if stated; document actual steps and line count. |
| R13 | Real Pi: boot to guide, tune with USB keyboard/remote, calibrate 4:3, reboot/restart and recover. Real composite CRT test required to advertise tested CRT compatibility. If unavailable, label hardware support unverified and ship browser preview. |
| R14 | Distribution audit: no copyrighted TV programs, ads, logos, music samples or scraped artwork; original assets or documented compatible licenses; dependency notices and SPDX inventory. |
| R15 | P1 bridge: real metrics agree with independently checked OS tools within documented sampling differences; simulation unmistakable; LAN off by default; no privileged calls or arbitrary commands. |

Measure compressed and uncompressed build size; target <=500 KiB gzip for P0 excluding host browser and optional assets, not a required reason to sacrifice correctness. Report dependencies honestly. For long-run tests include an accelerated simulated test and a real wall-clock soak, distinguish them. Add unit, property-based and integration tests; use negative tests that intentionally inject broken channels and invalid inputs, not just happy paths. Screenshots must be from running code, not generated mockups. Record a 15-second capture of real software. User listening and real hardware observation are manual gates; never simulate their approval.

## 8. Budgeted milestones

| Stage | Credits (planning estimates, not telemetry) | Deliverable |
|---|---:|---|
| 0 | 250 | Prior art check, browser/Pi feasibility, first real 320x240 channel and tune, SDK sketch, initial tests |
| 1 | 750 | Stable core, renderer/font, lifecycle, normalized input, settings and guide |
| 2 | 800 | Five functional reference channels, original art/music/game, repeatable seeded fixtures |
| 3 | 500 | CRT calibration, packaging, kiosk deployment and physical tests where possible |
| 4 | 350 | SDK examples, optional lab provider if P0 passes; optional additions only within budget |
| 5 | 850 | Tests, performance, accessibility, licensing/security, documentation, reproducible release and real demo |
| Reserve | 500 | Fix quality issues, trim scope, unanticipated platform problems |
| Total | 4,000 | Public-ready v0.1 candidate |

Kiro's credit usage is not a fixed mapping to code. At each stage log observed usage if accessible; otherwise mark unknown and ask owner to report remaining balance at milestone gates, not on every task. After first 250 credits, show working prototype and alternatives; proceed only within approved scope. Cut P1 before P0 quality. Stop at budget ceiling or request explicit approval for more credits. No promise to continue beyond session or tools available.

## 9. Kiro workflow and public release

Create root `.kiro/steering/product.md`, `tech.md`, `structure.md`, `quality.md`; create feature specs with `requirements.md`, `design.md`, `tasks.md`. Link acceptance IDs above, include tests early and list hardware/manual gates. Use separate specs for core, reference channels, deployment and release. Maintain `docs/DECISIONS.md`, `docs/VERIFICATION.md`, `docs/COMPATIBILITY.md`, `docs/CREDIT_LOG.md`, `docs/CHANNEL_SDK.md`, `docs/THREAT_MODEL.md`. Keep architecture simple. Run tests as work proceeds, record exact observed failures, fix root causes, update docs when decisions change. Maintain small logical commits if repository exists; never push without authorization.

Public deliverables: clear README with actual demo link once deployed, 30-second local quickstart, hardware connection diagram, channel SDK quickstart, screenshots from running app, 15-second demo, platform compatibility matrix, license and attribution, contribution guide, code of conduct, security policy, changelog, CI workflow, tagged release instructions, and tested static build artifacts. Use semantic versioning, versioned manifests, no secrets or personal telemetry in repo. Make demo usable from a static hosting path (relative asset URLs); configure deployment workflow without claiming it has deployed. No mandatory telemetry. No inclusion of employer IP, private media, commercial logos or live data from private infrastructure.

## 10. Master prompt to paste into Kiro (Spec mode, Amazon Ergo)

You are the principal software engineer, retro-computing designer, graphics/audio programmer and QA lead for Cleviewer. Read this specification in full. We have approximately 4,000 Kiro credits; use Amazon Ergo where available. Build an open-source, remote-first programmable channel platform that makes old televisions useful again, not another video playlist, a generic smart TV interface, or a new kernel.

Begin with a bounded feasibility spike: verify prior art and licenses, build a real 320x240 browser prototype with guide, two working channels, channel switching and overscan calibration, exercise real tests, and establish the Raspberry Pi deployment path. Create root .kiro steering and separate requirements/design/tasks for the milestones. Use the acceptance IDs in this document. Report uncertainty and actual credit use if visible. Do not spend the entire budget on planning.

Implement in small tested increments. Prioritize an excellent native-feeling TV interaction, original reference channels, genuinely reusable SDK, offline local execution, deterministic state, bounded resources, error recovery and documented hardware compatibility. Only trusted build-time channel modules are in v0.1. Do not weaken browser security or add arbitrary commands, public RF transmission, root services, accounts, mandatory cloud or tracking. Keep network control off by default. Respect intellectual property and document asset provenance. Do not claim electrical or physical hardware support based on simulated tests.

After the initial spike present the working prototype, commands, measured results, known limitations, engineering decisions and recommended go/no-go. Once approved, execute remaining P0 specs to completion, including tests and documentation. Add P1 only if P0 quality and budget permit. Investigate failures and fix them; do not replace difficult engineering with mock behavior. Stop for human review when audio/visual quality, real hardware, credentials, spending, publishing or significant safety/security decisions require it. Do not fabricate successful tests or benchmarks. Deliver a public-release candidate with reproducible builds, clear limitations, a live-demo-ready static site, actual screenshots and documentation. Do not publish or push until I explicitly authorize it.

The success criterion is simple: a stranger can try the demo in seconds, make a new channel in minutes, and install the same environment on an old television with compatible external hardware. Build something they want to keep running. Keep Cleviewer as the product brand and cleviewer.com as the intended public home; do not change the existing site, hosting or DNS or publish without my authorization.
