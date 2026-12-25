# Weather App

Search any city and see its live weather: temperature, conditions
(clear, rain, thunderstorm…), feels-like temperature, humidity and wind.

Built with vanilla HTML, CSS and JavaScript using the free
[Open-Meteo](https://open-meteo.com/) APIs — no API key required.
City names are resolved through the Open-Meteo Geocoding API, then
current conditions come from the Forecast API.

## Features

- **Live conditions** — temperature, WMO weather-code description
  (e.g. "Light rain", "Thunderstorm"), feels-like, humidity, wind,
  with a day/night indicator.
- **°C / °F toggle** — converts temperature and wind (km/h ↔ mph)
  instantly without refetching; the choice is remembered.
- **Recent searches** — last 5 cities saved in `localStorage`,
  de-duplicated, one click to search again.
- **Input validation** — empty, numeric or symbol input is rejected
  with a clear message before any network request is made.
- **Safe rendering** — API data is written with `textContent` only,
  never `innerHTML`, and responses are parsed defensively so missing
  fields show "—" instead of `NaN`.
- **Friendly errors** — city-not-found, network failure, timeout
  (10s abort) and service errors each get their own message; the
  search button disables while loading and stale responses from
  overlapping searches are ignored.
- **Accessible** — labelled input, `aria-live` status announcements,
  visible focus states, reduced-motion support.

## Run it

Open `index.html` in a browser. That's it — no build step, no key.

## Tests

Pure logic (validation, weather-code labels, unit conversion, recent
searches, response parsing) lives in `logic.js`, shared between the
browser and Node:

```bash
node --test logic.test.js
```

10 tests, all passing.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Page structure |
| `style.css` | Styling |
| `logic.js` | Pure, tested logic (no DOM, no fetch) |
| `script.js` | UI wiring and API calls |
| `logic.test.js` | Node test suite for `logic.js` |
