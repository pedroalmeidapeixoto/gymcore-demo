# GymCore — Interactive Demo

Clickable front-end demo of **GymCore**, a gym management platform. One sign-in, three views decided by the account's role:

| Persona | Device | What you can try |
|---|---|---|
| **Administrator** (Carla) | Web panel | Live dashboard with a (simulated) assistant, students, enrollments, Pix/card payments, sales funnel, classes, turnstile access, retention, rewards, reports and the audit trail |
| **Personal Trainer** (Rafael) | Mobile app | Only students linked to him: versioned workout prescriptions (with suggestions), physical assessments with live BMI, goals with automatic progress |
| **Student** (Marina) | Mobile app | Check-in, today's workout, class booking with waitlist, progress charts, paying the monthly fee, rewards club |

All data is fictional and lives in memory: nothing is saved and nothing leaves the browser.

The backend (C# · .NET 10 · Clean Architecture · EF Core · PostgreSQL) lives in [pedroalmeidapeixoto/GymCore](https://github.com/pedroalmeidapeixoto/GymCore). This demo validates the screens and business rules from the functional requirements before the API integration.

## Built for presenting

- **Welcome screen** explaining the project, with one-tap entry into each persona (already signed in with a demo account).
- **Missions** (top bar): 15 suggested tasks across the three personas. "Ir" takes the visitor to the right screen, and each mission checks itself off when the action is really done.
- **Phone-first**: on a real phone the trainer and student apps go full-screen and the admin sidebar becomes a hamburger menu. On a laptop the apps render inside a device frame with a side panel of missions.
- **Kiosk mode** for the booth computer: after 2 idle minutes a 15-second countdown appears, then the demo resets for the next visitor. Turn it on in *Missões → Cenários e opções*, or open the page with `?quiosque`.
- **Deep links**: `#admin`, `#personal` and `#aluno` open a persona directly (handy for QR codes and posters). The browser back button walks back through personas.
- **QR code**: when served from Vercel or GitHub Pages (or with `PUBLIC_URL` set in `js/demo.js`), the welcome screen shows a QR code so visitors can continue on their own phone.
- **Scenario switch**: "Simular aluna inadimplente" puts Marina's account overdue, to show the effects on the app and at the turnstile.

## Run locally

Requires Node.js 20+.

```bash
npm install
npm start            # http://127.0.0.1:4173
```

There is no build step: `index.html` loads plain CSS and JS files, so any static server works.

**Offline fallback:** `npm run bundle` writes `dist/gymcore-demo.html`, a single file with everything inlined that opens straight from disk or a USB stick (only the web fonts need internet).

## Tests

```bash
npm test             # static checks + all Playwright tests (desktop and mobile)
npm run test:desktop
npm run test:mobile
npm run report       # open the last HTML report
```

| Suite | What it guarantees |
|---|---|
| `scripts/check.mjs` | Every JS file parses, every referenced file exists, every `onclick` handler and icon name resolves, no duplicate ids |
| `tests/journey.spec.js` | A visitor completes all 15 missions using only clicks and typing, on desktop and on a phone, without a single JS error |
| `tests/crawl.spec.js` | A crawler opens every screen, tab, drawer and form and clicks **every** visible button (confirming dialogs, sometimes undoing), including the overdue-student scenario. Any JS error fails the run |
| `tests/layout.spec.js` | No horizontal overflow, the top bar never overlaps itself from 320 px to 1366 px, full-screen apps on phones, admin menu behaviour |
| `tests/demo.spec.js` | Welcome screen, deep links, back button, logout/login, reset, theme persistence, kiosk timing (with a fake clock), billing rule, mission edge cases |
| `tests/bundle.spec.js` | The offline single-file build works when opened from `file://` |

## Deployment

Hosted on **Vercel**, connected to this repository: every push to `main` is deployed. `vercel.json` runs `npm run build`, which copies only `index.html`, `css/` and `js/` into `_site/`, so tests and tooling are never published.

`.github/workflows/ci.yml` runs the static checks and the whole Playwright suite on every push and pull request.

On a `*.vercel.app` address the welcome screen shows a QR code to the demo automatically. With a custom domain, set `PUBLIC_URL` in `js/demo.js`.

## Project structure

```
index.html          markup for every screen, dialog and drawer
css/
  tokens.css        colour, type and spacing tokens (light + dark)
  base.css          top bar, buttons, forms, badges, cards
  layout.css        login, admin layout, dashboard, tables, module components
  overlays.css      dialogs, drawers, toasts
  mobile.css        phone frame and mobile app components
  demo.css          presentation layer: welcome screen, missions, responsive shell, kiosk
js/                 classic scripts, loaded in this order (they share one global scope)
  icons.js          inline SVG icon set
  data.js           fictional dataset modelled on the GymCore domain
  core.js           helpers, toasts, dialogs, validation, sortable tables
  data-modules.js   extra data for the expansion modules
  admin*.js         admin panel: navigation, dashboard, profiles, forms, modules
  notifications.js  notifications for the three personas
  personal.js       personal trainer app
  aluno.js          student app
  session.js        demo login and logout
  demo.js           presentation layer: persona switching, missions, kiosk, theme, QR
  main.js           startup and URL routing
scripts/            local static server, static checks and the offline bundler
tests/              Playwright suites
```

Business rules worth knowing when changing the code:

- The CPF is always shown masked; the trainer only sees students with an active link to him, and never enrollment or billing data.
- Physical assessments are append-only, and the audit trail (`Histórico / Auditoria`) is read-only.
- Paying a charge of a pending enrollment activates it (RF-PAG-06). On an active monthly plan, settling the last open charge generates next month's charge as pending (RF-PAG-01).
- Modules marked with a lime dot in the sidebar are proposed expansions beyond the documented V1 scope.

## Version history

V1 to V4 were single-file prototypes. V5 added the presentation layer; V6 (this repository) split the code into files and added the automated test suite, CI and fixes found by it. See [CHANGELOG.md](CHANGELOG.md).
