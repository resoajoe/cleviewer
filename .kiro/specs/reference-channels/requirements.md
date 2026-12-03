# Reference channel requirements

P0 lineup: THE GUIDE (00), THE CLOCK (01), THE OBSERVATORY (02), THE
JUKEBOX (03), THE ARCADE (04), THE GALLERY (05), SETTINGS (99). P1: THE LAB
(06), THE BULLETIN (07). Acceptance IDs refer to the master spec.

## R02 — Functional lineup

WHEN the viewer tunes to a P0 channel
THE SYSTEM SHALL present its stated function, not a placeholder.

## Clock

WHEN active
THE CLOCK SHALL show local time, date, weekday and a day-progress display.

## Observatory

WHEN active
THE OBSERVATORY SHALL show a date-seeded star field and an approximate
moon phase, clearly labeled as an illustration rather than a live sky view.

## Jukebox (P0, pending)

WHEN active after a user gesture enables audio
THE JUKEBOX SHALL synthesize original seeded notes and show an animated
spectrum. It SHALL be silent until enabled and stop when tuned away.

## Arcade (P0, pending)

WHEN active
THE ARCADE SHALL run one original playable game with pause/resume and
bounded local scores. It SHALL not keep running unseen.

## Gallery (P0, pending)

WHEN active
THE GALLERY SHALL show generative compositions with seeded changing
palettes and dimming/motion controls.

## Settings

WHEN active
SETTINGS SHALL provide overscan, palette profile, motion, calibration
grid, input help, and reset/export of local configuration.
