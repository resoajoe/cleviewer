# Dependency and license inventory

All runtime code in v0.1 is original Cleviewer code. There are no runtime
npm dependencies; the production build contains only this project's
TypeScript/CSS.

## Build and test tools

| Package | Version | License | Use |
|---|---|---|---|
| vite | 8.4.1 | MIT | Build and dev server |
| vitest | 5.1.2 | MIT | Unit and integration tests |
| typescript | 5.9.3 | Apache-2.0 | Type checking |
| @playwright/test | 1.65.2 | Apache-2.0 | Browser smoke tests |
| playwright / playwright-core | 1.65.2 | Apache-2.0 | Browser automation |
| @types/node | 26.6.11 | MIT | Type declarations for tests |
| lightningcss (+ platform binary) | 1.33.0 | MPL-2.0 | CSS processing inside Vite |
| rolldown | 1.3.4 | MIT | Bundler inside Vite |

Transitive dependencies are recorded in `package-lock.json`. All are
MIT, ISC, BSD-3-Clause, Apache-2.0, or MPL-2.0. MPL-2.0 is a file-level
copyleft license and is compatible with using these tools as separate
build-time dependencies; Cleviewer does not modify or redistribute their
source.

## Assets

- Bitmap font glyphs: original, authored for Cleviewer.
- Palette: original curated colors.
- Channel art and music: generated at runtime from code; no samples.
- Screenshots: captured from the running application.

No commercial logos, TV footage, advertisements, or scraped artwork are
included.
