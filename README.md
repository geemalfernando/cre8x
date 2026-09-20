# Nomi — Journey Companion (Transportation 2100)

Cre8x 3.0 Oracle Challenge submission. A single conversational journey companion that walks riders from bus → air-pod → smart road without ever requiring them to read a system map.

## Run locally

```bash
npm install
npm run dev
```

## Screens

- `/` — Home: unified search across all modes, voice input, saved trips, one-tap "somewhere safe" route.
- `/journey/:routeId` — Journey Details: step-by-step route, live delay banner, Simplify view toggle (with adaptive hesitation prompt).
- `/tracking/:routeId` — Live Tracking: map view with animated vehicle, persistent status card, and a non-map list fallback.

No backend — all route/tracking data is mocked in `src/data/mockData.js`.
