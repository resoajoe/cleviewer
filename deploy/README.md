# Deployment

Cleviewer is a static web application. There is no custom OS image and no
root daemon.

## Local static hosting

```bash
npm install
npm run build
npm run preview -- --host 127.0.0.1 --port 4173
```

The `dist/` directory can be served by any static file server. Asset paths
are relative, so a subpath deployment works.

## Optional local bridge (P1)

```bash
npm run build
npm run bridge
```

The bridge serves `dist/` on `http://127.0.0.1:8787` and exposes a
read-only `/api/status` endpoint with CPU, memory, uptime, disk, and
temperature when the OS provides them. It binds to loopback only, uses no
shell, and never executes commands. Set `CLEVIEWER_BRIDGE_PORT` or
`CLEVIEWER_DIST` to override defaults. Browser demos without the bridge
show an explicitly simulated fixture in THE LAB.

## Raspberry Pi kiosk (unverified)

The intended first target is a Raspberry Pi 4 Model B running Raspberry Pi
OS with Chromium in kiosk mode. This path has **not** been exercised on
real hardware yet. Treat the following as a checklist to validate, not a
verified recipe.

1. Install a current Raspberry Pi OS with desktop.
2. Install Node.js LTS or build on another machine and copy `dist/`.
3. Serve `dist/` from localhost.
4. Launch Chromium in kiosk mode against that local URL using the standard
   desktop autostart mechanism.
5. Use HDMI first. For composite, verify the cable pinout and the current
   official Raspberry Pi documentation for your OS version before changing
   boot configuration. Keep an HDMI recovery path.
6. Test reboot, restart, loss of network, audio permission, and overscan
   calibration on the real display.

No script in this repository edits boot configuration, installs services,
or runs as root. Any future installer must support dry run, explicit
approval, and uninstall/rollback.

## Browser demo

The static build is intended for owner-controlled static hosting at
cleviewer.com. Deployment, DNS, and hosting changes require owner
authorization and have not been performed.
