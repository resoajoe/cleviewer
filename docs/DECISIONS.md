# Architecture decisions

## D001 — TypeScript + Vite + Canvas 2D

Chosen for a static, framework-free runtime that runs identically in a
browser and a Pi kiosk. No React, Electron, or server is required for P0.

## D002 — 320x240 logical framebuffer

A 4:3 design resolution that scales by integers and stays readable on
composite video. It is not a claim about physical NTSC/PAL signal modes.

## D003 — Original palette and bitmap font

The palette and 8x8 glyphs are authored for Cleviewer. This avoids
proprietary console palettes, copyrighted fonts, and asset licensing risk.
Unsupported characters fall back to `?`; English first.

## D004 — Guide and settings are runtime-owned

CH 00 and CH 99 are shell views, not SDK channels. Third-party channels
cannot tune the TV or alter settings directly. Global controls (guide,
back, mute, volume, channel up/down, digits) are consumed before channel
actions.

## D005 — Trusted build-time channels only

v0.1 has no plugin loader, eval, or remote executable code. The SDK is a
convenience boundary, not a security boundary. Untrusted channels need a
separate isolated design.

## D006 — One scheduler, one canvas, one active channel

Only the active channel renders and produces audio. Tuning tears down the
previous channel, aborts its work, and stops audio. This prevents leaked
timers, listeners, and voices.

## D007 — Deterministic by construction

Seeded PRNG and injected wall/monotonic clocks make tests repeatable and
let channels derive "always on" state from wall time without restarting.

## D008 — Local static deployment

The build is static with relative asset paths. No service worker initially;
we will not promise offline cold start until cache invalidation is tested.

## D009 — No telemetry

No analytics, accounts, tracking, or mandatory cloud. Storage is small
local preferences and scores only.

## D010 — Hardware claims require hardware

Browser measurements are labeled as browser measurements. Raspberry Pi and
CRT compatibility remain unverified until exercised on real hardware.
