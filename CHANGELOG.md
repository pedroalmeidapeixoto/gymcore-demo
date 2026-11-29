# Changelog

## 6.0.0 — 2026-11-29

Repository release: the single-file prototype becomes a tested project.

### Added
- Project split into `index.html` + `css/` + `js/` (same load and cascade order as the single file).
- Static checks (`npm run check`) and Playwright suites: visitor journey, button crawler, layout, demo features and the offline bundle, on desktop and on a phone viewport.
- CI pipeline that runs every check on each push, and Vercel config that publishes only the site files.
- `npm run bundle`: single self-contained HTML (`dist/gymcore-demo.html`) as an offline fallback.

### Fixed
- The top bar covered the close button of drawers (student and trainer profiles) and the top of dialogs. Dialogs and drawers now stack above it.
- Paying Marina's charge from the admin panel left the student app with nothing to pay. Settling the last open charge of an active monthly plan now generates next month's charge (RF-PAG-01), with month-end dates clamped (Jan 31 → Feb 28).
- A turnstile check-in made the student's check-in mission impossible to complete; it now counts, and the turnstile simulator no longer defaults to the demo student.
- Editing the `#persona` in the address bar while the page was open did nothing; persona switches now also create history entries, so the phone's back button returns to the previous persona instead of leaving the demo.
- Escape now closes the admin's mobile menu and dismisses the kiosk warning.

## 5.0.0 — 2026-11-29

Presentation release for the project fair (still a single HTML file).

### Added
- Welcome screen with the project pitch, one-tap entry per persona, "how to use the demo" steps and a "behind the prototype" section (stack and solution layers).
- New top bar: persona switch, Missions, light/dark theme, reset.
- Missions: 15 tasks across the three personas that complete themselves, with a congratulations dialog per persona and for the whole demo.
- Side panel with the persona's missions next to the phone on desktop.
- Kiosk mode (`?quiosque` or the toggle in Missions) that resets the demo after 2 idle minutes.
- Deep links (`#admin`, `#personal`, `#aluno`) that open a persona directly.
- QR code on the welcome screen when the demo has a public URL.

### Changed
- Real phones get the trainer and student apps full-screen (no fake device frame); the admin sidebar becomes an off-canvas menu below 760 px.
- "Outside the documented backend" labels renamed to "Módulo de expansão (roadmap)".

## 4.0 and earlier

Single-file HTML prototypes (`V1-GymCore.html` to `V4-GymCore.html`), kept alongside the project documentation.
