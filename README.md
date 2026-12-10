# ChargeMate — Frontend

**Electric mobility, simplified.** ChargeMate helps EV drivers find charging stations, check connector compatibility and charging speed, and get directions. Station hosts can submit their chargers for listing.

| Desktop | Mobile |
| --- | --- |
| ![Home](docs/screenshots/desktop-home.jpg) | ![Mobile home](docs/screenshots/mobile-home.jpg) |
| ![Find stations](docs/screenshots/desktop-stations.jpg) | ![Mobile map](docs/screenshots/mobile-stations-map.jpg) |

More screens: [`docs/screenshots`](docs/screenshots). Audit and change log: [`docs/REVAMP.md`](docs/REVAMP.md).

## Features

- **Find stations** (`/stations`) — search by area, city or station name with suggestions; "use my location" sorting by distance; filters for connector, charging speed, network and 24-hour opening; list + interactive map (side by side on desktop, list/map toggle on mobile). Search and filters live in the URL, so results can be shared and survive refresh.
- **Station details** (`/stations/:id`) — connectors (type, AC/DC, power, points), pricing, hours, amenities, contact, directions, call, save, copy link, nearby stations and a location map. Anything the operator hasn't provided is shown as *not provided* — never invented.
- **Vehicle compatibility** — save your car's connector(s) on `/saved`; matching chargers are highlighted everywhere and a "Fits my vehicle" filter appears.
- **Saved stations** (`/saved`) — bookmark stations; stored in this browser only.
- **How to charge** (`/how-to-charge`) — step-by-step guide, connector guide, speed guide and FAQ.
- **Host a station** (`/business`) — site checklist and a validated submission form (stored server-side as *pending review*).
- **About** (`/about`) and a helpful 404.
- Original URLs (`/Find-Stations`, `/howtocharge`, `/Customer-Profile`, `/Vendor-Profile`, `/Business`, `/About`) redirect to their new pages.

## Data sources and demo mode

The app loads stations from the ChargeMate API (`ChargeMate-backend`). It calls `GET /api/stations` and automatically falls back to the legacy `GET /Backend/test/stations` route for backends that haven't been redeployed.

Most live stations come from [Open Charge Map](https://openchargemap.org), imported by the backend, under **CC BY 4.0**. That licence requires credit, so the footer, the stations list and each imported station's page credit Open Charge Map, and station pages link back to the original record. Open Charge Map statuses are not live and are never shown as availability; missing values show as "Not listed".

**Demo mode** shows *fictional* sample stations (`src/data/demo-stations.json`, mirrored from the backend). It is always labelled with a banner and "Sample data" badges, and contains no live availability. Demo mode is used when:

1. `REACT_APP_DATA_MODE=demo` is set, or
2. the API can't be reached and the user clicks **Browse demo stations**, or
3. the backend itself runs with `DATA_MODE=demo`.

Live charger availability, payments and booking are intentionally **not** shown — no data source supports them.

## Getting started

```bash
npm install
cp .env.example .env.local   # optional
npm start                    # http://localhost:3000
```

| Variable | Default | Purpose |
| --- | --- | --- |
| `REACT_APP_API_URL` | `https://chargemate-backend-1.onrender.com` | API base URL |
| `REACT_APP_DATA_MODE` | *(empty)* | `demo` to always use sample data |
| `REACT_APP_MAP_TILE_URL` | OpenStreetMap | Map tile URL template |
| `REACT_APP_MAP_ATTRIBUTION` | OSM attribution | Attribution HTML for the tiles |

These values are bundled into the client — never put secrets in them.

### Scripts

| Command | What it does |
| --- | --- |
| `npm start` | Dev server |
| `npm run start:demo` | Dev server with demo data only |
| `npm run build` | Production build (`build/`) |
| `npm run test:ci` | Run all tests once |
| `npm run lint` | ESLint (zero warnings allowed) |

### Running the full stack locally without a database

```bash
# terminal 1 — in ChargeMate-backend
DATA_MODE=demo npm start          # API on :4000 with sample data
# terminal 2 — here
REACT_APP_API_URL=http://localhost:4000 npm start
```

## Maps

Maps use [Leaflet](https://leafletjs.com/) with OpenStreetMap tiles: free and no API key. The public OSM tile server has a [fair-use policy](https://operations.osmfoundation.org/policies/tiles/) that suits low traffic. For production scale, point `REACT_APP_MAP_TILE_URL` at a commercial tile provider (for example MapTiler or Stadia Maps — both need an API key and have free tiers). Directions open Google Maps via a plain URL (no key needed).

## Project structure

```
src/
  api/            fetch wrapper (timeouts, errors) + station endpoints
  components/
    layout/       header, footer, demo banner, page layout
    stations/     station card, map, search, filters, power meter
    ui/           buttons, badges, alerts, form fields, logo
  context/        StationsContext (loading/demo), PreferencesContext (saved, vehicle)
  data/           fictional demo dataset
  hooks/          geolocation, media query, document title
  lib/            normalisation, filtering, connector reference data, geo helpers
  pages/          one file per route (+ page CSS)
  styles/         design tokens and base styles
```

### Design system

Tokens live in `src/styles/tokens.css`: background `#F6F7F2`, ink `#202720`, secondary surface `#E9EDE5`, electric accent `#B6E847` (used only as a fill with dark text), dark surface `#1D2922`, border `#DDE2D8`. Muted body text uses `#5D665B` (the brief's `#7C857A` is kept for large text and icons only, because it doesn't meet WCAG AA contrast at body size). Typeface: Manrope (self-hosted via `@fontsource-variable/manrope`). The signature element is the three-bar **power meter** shown on stations, map pins and guides.

## Deployment

Vercel builds with the Node.js version in `package.json` → `engines.node` (`26.x`); Vercel has discontinued Node 20. Local development works on Node 18+ (npm may print an engine warning).

Single-page app: the host must serve `index.html` for unknown paths. `public/_redirects` handles this on Netlify; configure the equivalent rewrite on other hosts.
