# Compatibility

Cleviewer is a user-space browser application. It does not replace TV
firmware and does not transmit RF.

## Verified

| Target | Status | Notes |
|---|---|---|
| macOS arm64, Google Chrome (Playwright) | Verified | 9 smoke tests; screenshots; performance sample |
| Loopback telemetry bridge (macOS arm64, Node) | Verified | Status API, static serving, path traversal tests |

## Not yet verified

| Target | Status | Notes |
|---|---|---|
| Safari | Unverified | No Safari automation run yet |
| Firefox | Unverified | Not in the current test matrix |
| Raspberry Pi 4 Model B, Raspberry Pi OS, Chromium kiosk | Unverified | Primary physical target |
| Raspberry Pi 5 / Zero / other SBCs | Unverified | Community/experimental until tested |
| HDMI display | Unverified | Expected simplest path |
| Composite CRT via Pi TRRS AV cable | Unverified | Requires compatible Pi-wired cable and OS composite setup |
| External HDMI-to-composite converter | Unverified | Converter quality and NTSC/PAL support vary |
| Antenna-only set via external RF modulator | Unverified | Wired external modulator only; no over-the-air transmission |
| Native smart-TV/tablet browser builds | Out of scope | Use an external host when needed |
| Original mechanical TV dials/tuners | Not supported | No claim of mechanical control |

## Connection guidance

- HDMI: use a standard HDMI cable and the Pi's normal display settings.
- Composite: the Pi 4's 4-pole TRRS jack carries composite video and
  stereo audio only with a cable wired for the Pi pinout. Verify the
  pinout and the current Raspberry Pi OS composite configuration before
  changing boot files. Some OS versions require disabling the KMS driver
  or using `raspi-config`; keep an HDMI recovery path.
- RF-only sets: use an external wired RF modulator configured for the
  set's standard. Do not transmit over the air.
- Never open a CRT cabinet or work on high-voltage hardware.

## Display notes

The canvas is 320x240 logical pixels, 4:3, scaled by integers with
letterboxing on 16:9 screens. Physical pixels are not assumed square.
Overscan margins are adjustable from 0–15% per edge, with a calibration
grid in settings.
