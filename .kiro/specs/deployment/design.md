# Deployment design

## P0 distribution

- `vite build` produces `dist/` with relative asset URLs.
- Any static server can host it; `npm run preview` is the local reference.
- No service worker initially. Offline cold start is not promised until
  cache update and invalidation are tested.

## Raspberry Pi path (unverified)

- Raspberry Pi 4 Model B + Raspberry Pi OS + Chromium kiosk is the first
  reference target.
- HDMI first. Composite requires a Pi-compatible TRRS cable or an external
  powered HDMI-to-composite converter, with the correct NTSC/PAL standard.
- Kiosk launch uses standard desktop autostart, not a custom OS image.
- The app is served locally; no root daemon.

## Future bridge (P1)

- Optional Node bridge serves static assets and a narrow read-only status
  API on 127.0.0.1.
- Linux `/proc` sampling with documented units and timestamps. Unsupported
  temperature remains unknown.
- No shell interpolation, arbitrary URLs, process control, or privileged
  calls. LAN control is off by default and requires explicit pairing if
  ever implemented.

## Verification required before claims

- Real Pi 4 boot, tuning, calibration, reboot recovery.
- Real composite CRT test before advertising CRT compatibility.
- Network-blocked offline test and external request interception.
