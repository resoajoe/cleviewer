# Core runtime requirements

Acceptance IDs refer to the master specification.

## R01 — Reproducible local start

WHEN a developer clones the repository and runs the documented install and
build commands
THE SYSTEM SHALL build and run without an account, API key, or network
service.

## R02 — Tuning model

WHEN a user enters a valid channel number, presses channel up/down, or
selects a guide entry
THE SYSTEM SHALL tune to that channel.

WHEN a user enters an invalid channel number
THE SYSTEM SHALL keep the current channel and show a clear status.

## R03 — Input reachability

WHEN any channel is active
THE SYSTEM SHALL keep guide, back, mute, volume, channel up/down, and digits
available before channel actions.

## R04 — Bounded lifecycle

WHEN channels are tuned repeatedly
THE SYSTEM SHALL leave exactly one active channel and no leaked timers,
listeners, or audio voices.

## R05 — Safe area and aspect

WHEN rendering at any supported display size
THE SYSTEM SHALL preserve 4:3 and keep channel UI inside the configured
safe area.

## R10 — Determinism

WHEN the same seed and injected time are used
THE SYSTEM SHALL produce the same PRNG sequence and reference rendering.

## R11 — Failure isolation

WHEN a channel manifest is invalid, a channel throws, or stored settings
are corrupt
THE SYSTEM SHALL reject or recover without breaking the guide.

## R12 — SDK quickstart

WHEN a developer follows the documented SDK quickstart
THE SYSTEM SHALL allow a new channel in under 30 nonblank lines of channel
code, excluding no imports or setup beyond the documented steps.
