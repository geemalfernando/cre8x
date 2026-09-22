# Nomi — Journey Companion

A Cre8x 3.0 Oracle Challenge prototype for exploring a journey by voice or text, with English and Sinhala interfaces.

Live site: https://cre8x-two.vercel.app

## What you can do

- Search real places and open Google Maps directions.
- Find nearby bus stops, train stations, airports/helipads, and parking locations.
- Dictate searches and questions, then listen to assistant replies when your browser supports speech.
- Explore guided demo journeys, a map view, and a simpler list view.
- Read the illustrated introduction and switch between light and dark themes.

Air-Pod and Smart Road are demo concepts mapped to airports/helipads and parking locations. Guided route times, tracking, and safe-route suggestions are simulated, not live transport guarantees.

## Run locally

```bash
npm install
cp .env.example .env.local
npm run dev
```

Set `GEMINI_API_KEY` in `.env.local` to enable the assistant. Never prefix this key with `VITE_`: it belongs on the server. Local environment files are ignored by Git.

## Routes

The app uses hash routing. After the intro and landing page:

- `/#/` — destination search, nearby transport, and map.
- `/#/journey/:routeId` — guided demo journey.
- `/#/tracking/:routeId` — demo tracking and directions.

## Check the project

```bash
npm run build
npm run lint
node tests/transit-api.mjs
```

Browser checks require Playwright and a dev server on port 5180:

```bash
npm run dev -- --port 5180
node tests/voice-search.mjs
node tests/transit-browser.mjs
```

If Playwright is installed outside the project, set `PLAYWRIGHT_MODULE` to its `index.mjs` path. Browser tests simulate speech events; real microphone capture depends on device permissions and browser support.

## Vercel deployment

Vercel builds the Vite client and runs functions in `api/`. Set `GEMINI_API_KEY` in the project's production environment. The existing project is named `cre8x`.

```bash
npx vercel@59.23.2 --prod
```

Once GitHub is connected, pushes to `main` deploy to production and other branches receive preview deployments. Configure a preview Gemini key separately if assistant access is needed in previews.

## Artwork

Generated landing images are in `public/images/`. Prompts and generation details are recorded in [docs/landing-artwork.md](docs/landing-artwork.md).
