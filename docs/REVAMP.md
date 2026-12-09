# ChargeMate revamp — audit and change log

## 1. What the original project was

**Problem:** EV drivers need an easy way to find charging stations and understand whether they can charge there. Station owners need a way to be found.

**Users:** EV drivers (primary) and charging-station hosts / "vendors" (secondary). The project is India-focused (₹ pricing, map centred on Chhatrapati Sambhajinagar, Indian team).

**Stack:** Create React App (React 18, React Router 6, plain CSS) + Express/Mongoose API on Render with MongoDB Atlas.

### Audit findings (before)

| Area | State |
| --- | --- |
| Station list from API | **Worked** — fetched `/Backend/test/stations` |
| Search | **Partial** — filtered `Address1` only; button-only (no Enter); no empty state; crashed on records without `Address1` |
| Station cards | **Broken** — every card showed hardcoded "75Rs/hr · CCS · Open 24 Hours · 70 kW" regardless of the station |
| Map | **Partial** — a static Google Maps iframe of one area, unrelated to the data |
| Station details | **Missing** |
| Filters (connector / speed) | **Missing** |
| Loading / error / empty states | **Missing** — a failed request left a blank page |
| Home page | Lorem-ipsum copy, unverified claims ("900+ stations across the U.S."), four "Learn More"/store buttons that did nothing |
| Footer | All seven links were `href="#"` |
| Customer profile | **Fake** — hardcoded "Harry Potter" data and placeholder bookings |
| Vendor profile | **Fake** — hardcoded earnings/customers; unused "add station" state; no form |
| Host "add station" flow | Described in the Business page, but **no form and no API** |
| Bookings / transactions | Schemas only — **no routes** |
| Routing | `homepage: "./"` breaks assets on nested routes; no 404 |
| Tests / lint | The only test was CRA's default and **failed**; 14 lint errors (CI build fails) |
| Backend | **Committed MongoDB username/password**; `/Backend/test/users` returned every user **including passwords**; server only listened after DB connect (so the deployed API hangs when the DB is unreachable — which is what happens today); no `start` script; unused `multer` |
| Frontend deps | `express`, `express-session`, `mongodb`, `mongoose` installed in the React app but unused |

## 2. What changed

### Product
- Rebuilt every page around the original concept: **find stations → understand them → get there**, plus **host a station**.
- New **station details** page, **filters** (connector, speed, network, 24 h), **search suggestions**, **near me** distance sorting, interactive **map with power-labelled pins**, **saved stations** and **vehicle connector compatibility** (replacing the fake profiles with real, local functionality).
- **Host submission form** with full validation, connected to a new API endpoint; submissions are stored as *pending* in their own collection so unreviewed data never appears publicly.
- Honest data handling everywhere: missing values say "not provided"; no live availability, pricing or ratings are ever invented; demo data is clearly labelled.
- Removed dead controls (App Store/Play Store buttons for an app that doesn't exist, placeholder social links) instead of leaving them non-functional.
- Old URLs redirect to the new pages.

### Design
- New design system (tokens, components) on the requested palette; Manrope; restrained motion with `prefers-reduced-motion` respected.
- Responsive layouts designed per breakpoint: split list/map on desktop; list ↔ full-screen map toggle with a station preview sheet on mobile; mobile navigation menu.
- Accessibility: skip link, landmarks, visible focus rings, labelled controls, ARIA combobox search, `aria-pressed` toggles, `aria-live` result counts, form errors linked with `aria-describedby` and focus moved to the first error, AA-contrast text colours.

### Engineering
- Frontend restructured into `api / components / context / hooks / lib / pages / styles`; one station loader shared across pages; URL-driven filter state; Leaflet code-split.
- API client with timeouts, typed errors, and a slow-server notice (Render free tier cold starts).
- Data normaliser that accepts both the legacy scraped shape (`Place_name`, `Address1`, …) and the schema shape (`name`, `location`, …).
- Backend split into `app` / `models` / `repositories` / `lib`; credentials moved to `MONGODB_URI`; server listens immediately and returns 503 while the DB is down; new `/api/health`, `/api/stations`, `/api/stations/:id`, `/api/connector-types`, `/api/station-submissions`; legacy stations route kept; password-leaking users route removed; `DATA_MODE=demo` for running without a database.
- Removed unused dependencies (frontend: express, express-session, mongodb, mongoose, web-vitals; backend: multer).

## 3. Verification

| Check | Result |
| --- | --- |
| Frontend production build (`CI=true`, warnings = errors) | ✅ passes |
| Frontend lint (`eslint --max-warnings=0`) | ✅ 0 problems |
| Frontend tests | ✅ 31 / 31 (filters, normaliser, routing, search, filters, empty/error/demo states, legacy API fallback, details, saving, host form validation/success/422/network failure) |
| Backend tests (`node --test`) | ✅ 11 / 11 |
| Browser run (Playwright, Chromium; desktop 1440×900 + iPhone 13) against the API in demo mode | ✅ 17 scripted interaction checks; no page errors or console errors; no broken images; no horizontal overflow on any page |
| Live API (`chargemate-backend-1.onrender.com`) | ⚠️ Not verifiable — the service accepts connections but never responds (consistent with its DB connection failing). Live MongoDB could not be reached from the build environment either. |

## 4. Remaining blockers and follow-ups

1. **Rotate the MongoDB password now.** The old connection string (user + password) is in the git history of `ChargeMate-backend`. Removing it from history needs a force-push, which was not done. After rotating, set `MONGODB_URI` on Render.
2. **Redeploy the backend** with `MONGODB_URI` (and optionally `CORS_ORIGIN`). The current deployment doesn't respond. Until then, the frontend shows an error with a demo fallback.
3. **Real station data is likely sparse.** The original schema has no connector, power or pricing fields, so live records probably lack them (the old UI covered this with hardcoded values). This couldn't be confirmed because the live API is down. The UI handles it honestly, but filters only become useful once operators/hosts provide connector data. Approved host submissions should be copied into `stations` — there is no admin review UI yet.
4. **Accounts / authentication** don't exist (the old profiles were static mock-ups). Saved stations and vehicle settings are per-browser. Real accounts need an auth design (password hashing, sessions/JWT) — not implemented to avoid half-built security.
5. **Bookings & payments** — schemas exist but no flows; out of scope until a payments provider and operator integrations are approved.
6. **Live availability** — needs an OCPI/operator integration; deliberately not simulated.
7. **Map tiles at scale** — move from public OSM tiles to a keyed provider before significant traffic.
8. **Marker clustering** — pins overlap when zoomed far out; consider `react-leaflet-cluster` once the dataset grows.
9. **Submission abuse protection** — the submission endpoint validates and size-limits input but has no rate limiting or CAPTCHA.
10. **Frontend hosting config** — no deployment config was found; `public/_redirects` covers Netlify, other hosts need an SPA rewrite.
