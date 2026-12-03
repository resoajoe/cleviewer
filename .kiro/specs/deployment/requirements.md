# Deployment requirements

Acceptance IDs refer to the master specification.

## R01 — Static distribution

WHEN the project is built
THE SYSTEM SHALL produce static assets with relative paths that run from
any static host without a server-side runtime.

## R08 — Offline local runtime

WHEN the built app is served locally and internet access is blocked
THE SYSTEM SHALL continue to run and make no unexpected external requests.

## R13 — Physical reference target

WHEN installed on a Raspberry Pi 4 with a compatible display path
THE SYSTEM SHALL boot to the guide, tune with a USB keyboard/remote,
calibrate overscan, and recover after reboot.

WHEN no physical test has been performed
THE SYSTEM SHALL NOT claim tested compatibility.

## Installer safety

WHEN deployment scripts are used
THE SYSTEM SHALL support dry run, require explicit approval for system
changes, avoid `curl | sudo sh`, avoid root runtime, and provide
uninstall/rollback.

## Hardware safety

WHEN connecting a television
THE SYSTEM SHALL use external video connections only, with no CRT cabinet
opening, no high-voltage modification, and no over-the-air RF transmission.
