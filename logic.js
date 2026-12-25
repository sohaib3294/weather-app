// Pure logic for the Weather App — no DOM, no fetch.
// Works in the browser (window.WeatherLogic) and in Node (module.exports)
// so the same code the page runs is covered by logic.test.js.
(function (root, factory) {
  const api = factory();
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.WeatherLogic = api;
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  // Trim, collapse inner spaces, and reject input that can never be a
  // city name before spending a network request on it.
  function validateCity(input) {
    if (typeof input !== "string") return { ok: false, error: "Enter a city name." };
    const value = input.trim().replace(/\s+/g, " ");
    if (!value) return { ok: false, error: "Enter a city name." };
    if (value.length < 2) return { ok: false, error: "City name is too short." };
    if (value.length > 60) return { ok: false, error: "City name is too long." };
    // Letters (any script), spaces, hyphens, apostrophes, periods.
    if (!/^[\p{L}][\p{L}\s.'-]*$/u.test(value)) {
      return { ok: false, error: "City names use letters only — check for typos." };
    }
    return { ok: true, value };
  }

  // WMO weather interpretation codes used by Open-Meteo.
  const WEATHER_CODES = {
    0: "Clear sky",
    1: "Mainly clear",
    2: "Partly cloudy",
    3: "Overcast",
    45: "Fog",
    48: "Depositing rime fog",
    51: "Light drizzle",
    53: "Drizzle",
    55: "Dense drizzle",
    56: "Light freezing drizzle",
    57: "Freezing drizzle",
    61: "Light rain",
    63: "Rain",
    65: "Heavy rain",
    66: "Light freezing rain",
    67: "Freezing rain",
    71: "Light snow",
    73: "Snow",
    75: "Heavy snow",
    77: "Snow grains",
    80: "Light rain showers",
    81: "Rain showers",
    82: "Violent rain showers",
    85: "Light snow showers",
    86: "Snow showers",
    95: "Thunderstorm",
    96: "Thunderstorm with light hail",
    99: "Thunderstorm with heavy hail",
  };

  function weatherCodeLabel(code) {
    return WEATHER_CODES[code] || "Unknown conditions";
  }

  function cToF(celsius) {
    return (celsius * 9) / 5 + 32;
  }

  // unit is "c" or "f". Returns a rounded display string like "28°C".
  function formatTemp(celsius, unit) {
    if (!Number.isFinite(celsius)) return "—";
    const value = unit === "f" ? cToF(celsius) : celsius;
    return Math.round(value) + (unit === "f" ? "°F" : "°C");
  }

  // Wind arrives in km/h; show mph when the user picked Fahrenheit.
  function formatWind(kmh, unit) {
    if (!Number.isFinite(kmh)) return "—";
    if (unit === "f") return Math.round(kmh * 0.621371) + " mph";
    return Math.round(kmh) + " km/h";
  }

  // Most-recent-first list, de-duplicated case-insensitively, capped.
  function addRecent(list, city, max) {
    const cap = max || 5;
    const clean = Array.isArray(list) ? list.filter((c) => typeof c === "string" && c.trim()) : [];
    const rest = clean.filter((c) => c.toLowerCase() !== city.toLowerCase());
    return [city, ...rest].slice(0, cap);
  }

  // Defensive parsing: the API shape is not trusted blindly. Anything
  // missing or non-numeric returns null instead of rendering "NaN".
  function parseGeocode(json) {
    const first = json && Array.isArray(json.results) ? json.results[0] : null;
    if (!first) return null;
    const { latitude, longitude, name, country, admin1 } = first;
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude) || !name) return null;
    return { latitude, longitude, name, country: country || "", region: admin1 || "" };
  }

  function parseCurrent(json) {
    const cur = json && json.current;
    if (!cur) return null;
    const tempC = cur.temperature_2m;
    if (!Number.isFinite(tempC)) return null;
    return {
      tempC,
      feelsC: Number.isFinite(cur.apparent_temperature) ? cur.apparent_temperature : null,
      humidity: Number.isFinite(cur.relative_humidity_2m) ? cur.relative_humidity_2m : null,
      windKmh: Number.isFinite(cur.wind_speed_10m) ? cur.wind_speed_10m : null,
      code: Number.isFinite(cur.weather_code) ? cur.weather_code : null,
      isDay: cur.is_day === 1,
    };
  }

  return {
    validateCity,
    weatherCodeLabel,
    cToF,
    formatTemp,
    formatWind,
    addRecent,
    parseGeocode,
    parseCurrent,
  };
});
