// Node tests for logic.js — run with: node --test logic.test.js
const test = require("node:test");
const assert = require("node:assert/strict");
const L = require("./logic.js");

test("validateCity trims and collapses spaces", () => {
  assert.deepEqual(L.validateCity("  New   York "), { ok: true, value: "New York" });
});

test("validateCity rejects empty, numeric and symbol input", () => {
  assert.equal(L.validateCity("").ok, false);
  assert.equal(L.validateCity("   ").ok, false);
  assert.equal(L.validateCity("12345").ok, false);
  assert.equal(L.validateCity("<script>").ok, false);
  assert.equal(L.validateCity(null).ok, false);
});

test("validateCity accepts hyphens, apostrophes and non-Latin names", () => {
  assert.equal(L.validateCity("Stratford-upon-Avon").ok, true);
  assert.equal(L.validateCity("N'Djamena").ok, true);
  assert.equal(L.validateCity("لاہور").ok, true);
});

test("weatherCodeLabel maps WMO codes and falls back safely", () => {
  assert.equal(L.weatherCodeLabel(0), "Clear sky");
  assert.equal(L.weatherCodeLabel(61), "Light rain");
  assert.equal(L.weatherCodeLabel(95), "Thunderstorm");
  assert.equal(L.weatherCodeLabel(1234), "Unknown conditions");
  assert.equal(L.weatherCodeLabel(undefined), "Unknown conditions");
});

test("formatTemp converts and rounds, never prints NaN", () => {
  assert.equal(L.formatTemp(28.4, "c"), "28°C");
  assert.equal(L.formatTemp(0, "f"), "32°F");
  assert.equal(L.formatTemp(100, "f"), "212°F");
  assert.equal(L.formatTemp(NaN, "c"), "—");
  assert.equal(L.formatTemp(undefined, "f"), "—");
});

test("formatWind switches km/h to mph with the unit", () => {
  assert.equal(L.formatWind(16.2, "c"), "16 km/h");
  assert.equal(L.formatWind(16.0934, "f"), "10 mph");
  assert.equal(L.formatWind(null, "c"), "—");
});

test("addRecent de-duplicates case-insensitively and caps the list", () => {
  assert.deepEqual(L.addRecent(["Lahore", "Karachi"], "lahore"), ["lahore", "Karachi"]);
  assert.deepEqual(L.addRecent(["A", "B", "C", "D", "E"], "F"), ["F", "A", "B", "C", "D"]);
  assert.deepEqual(L.addRecent("corrupted", "Lahore"), ["Lahore"]);
  assert.deepEqual(L.addRecent([null, 42, " Multan "], "Lahore"), ["Lahore", " Multan "]);
});

test("parseGeocode returns the first place or null", () => {
  const json = { results: [{ latitude: 31.55, longitude: 74.34, name: "Lahore", country: "Pakistan", admin1: "Punjab" }] };
  assert.deepEqual(L.parseGeocode(json), {
    latitude: 31.55, longitude: 74.34, name: "Lahore", country: "Pakistan", region: "Punjab",
  });
  assert.equal(L.parseGeocode({}), null);
  assert.equal(L.parseGeocode({ results: [] }), null);
  assert.equal(L.parseGeocode({ results: [{ name: "Nowhere" }] }), null);
  assert.equal(L.parseGeocode(null), null);
});

test("parseCurrent extracts fields and rejects missing temperature", () => {
  const json = { current: { temperature_2m: 28.1, apparent_temperature: 30.2, relative_humidity_2m: 41, wind_speed_10m: 12.6, weather_code: 2, is_day: 1 } };
  assert.deepEqual(L.parseCurrent(json), {
    tempC: 28.1, feelsC: 30.2, humidity: 41, windKmh: 12.6, code: 2, isDay: true,
  });
  assert.equal(L.parseCurrent({ current: {} }), null);
  assert.equal(L.parseCurrent({}), null);
  assert.equal(L.parseCurrent(null), null);
});

test("parseCurrent tolerates optional fields being absent", () => {
  const parsed = L.parseCurrent({ current: { temperature_2m: 5 } });
  assert.equal(parsed.tempC, 5);
  assert.equal(parsed.feelsC, null);
  assert.equal(parsed.humidity, null);
  assert.equal(parsed.isDay, false);
});
