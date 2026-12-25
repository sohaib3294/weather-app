// UI wiring for the Weather App. All pure logic lives in logic.js.
// API data is rendered with textContent only — never innerHTML — so a
// place name coming back from the API cannot inject markup into the page.
(function () {
  "use strict";
  const L = window.WeatherLogic;

  const form = document.getElementById("search-form");
  const input = document.getElementById("city");
  const button = document.getElementById("search-btn");
  const status = document.getElementById("status");
  const result = document.getElementById("result");
  const recentsWrap = document.getElementById("recents-wrap");
  const recentsEl = document.getElementById("recents");
  const unitButtons = { c: document.getElementById("unit-c"), f: document.getElementById("unit-f") };

  let unit = localStorage.getItem("weather-unit") === "f" ? "f" : "c";
  let lastWeather = null; // { place, current } so unit toggle re-renders without refetching
  let requestSeq = 0; // ignore stale responses if searches overlap

  function loadRecents() {
    try {
      const parsed = JSON.parse(localStorage.getItem("weather-recents") || "[]");
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function renderRecents() {
    const recents = loadRecents();
    recentsEl.replaceChildren();
    recentsWrap.hidden = recents.length === 0;
    for (const city of recents) {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "chip";
      chip.textContent = city;
      chip.addEventListener("click", () => {
        input.value = city;
        search(city);
      });
      recentsEl.appendChild(chip);
    }
  }

  function renderWeather() {
    if (!lastWeather) return;
    const { place, current } = lastWeather;
    const where = [place.name, place.region, place.country].filter(Boolean).join(", ");
    document.getElementById("place").textContent = where;
    document.getElementById("temp").textContent = L.formatTemp(current.tempC, unit);
    document.getElementById("condition").textContent =
      L.weatherCodeLabel(current.code) + (current.isDay ? "" : " · Night");
    document.getElementById("feels").textContent = L.formatTemp(current.feelsC, unit);
    document.getElementById("humidity").textContent =
      current.humidity === null ? "—" : Math.round(current.humidity) + "%";
    document.getElementById("wind").textContent = L.formatWind(current.windKmh, unit);
    result.hidden = false;
  }

  function setUnit(next) {
    unit = next;
    localStorage.setItem("weather-unit", unit);
    for (const key of ["c", "f"]) {
      unitButtons[key].setAttribute("aria-pressed", String(key === unit));
      unitButtons[key].classList.toggle("active", key === unit);
    }
    renderWeather();
  }

  async function fetchJson(url) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10000);
    try {
      const res = await fetch(url, { signal: controller.signal });
      if (!res.ok) throw new Error("Weather service returned an error. Try again.");
      return await res.json();
    } catch (err) {
      if (err.name === "AbortError") throw new Error("Request timed out. Check your connection and try again.");
      if (err instanceof TypeError) throw new Error("Network error. Check your connection and try again.");
      throw err;
    } finally {
      clearTimeout(timer);
    }
  }

  async function search(rawCity) {
    const check = L.validateCity(rawCity);
    if (!check.ok) {
      status.textContent = check.error;
      input.focus();
      return;
    }
    const seq = ++requestSeq;
    button.disabled = true;
    status.textContent = "Loading…";
    try {
      const geo = await fetchJson(
        "https://geocoding-api.open-meteo.com/v1/search?count=1&name=" +
          encodeURIComponent(check.value)
      );
      const place = L.parseGeocode(geo);
      if (!place) throw new Error(`City not found: “${check.value}”. Check the spelling.`);

      const forecast = await fetchJson(
        "https://api.open-meteo.com/v1/forecast?latitude=" + place.latitude +
          "&longitude=" + place.longitude +
          "&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code,is_day"
      );
      const current = L.parseCurrent(forecast);
      if (!current) throw new Error("Weather data was incomplete. Try again.");

      if (seq !== requestSeq) return; // a newer search already won
      lastWeather = { place, current };
      status.textContent = "";
      renderWeather();
      localStorage.setItem(
        "weather-recents",
        JSON.stringify(L.addRecent(loadRecents(), place.name))
      );
      renderRecents();
    } catch (err) {
      if (seq !== requestSeq) return;
      status.textContent = err.message;
    } finally {
      if (seq === requestSeq) button.disabled = false;
    }
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    search(input.value);
  });
  unitButtons.c.addEventListener("click", () => setUnit("c"));
  unitButtons.f.addEventListener("click", () => setUnit("f"));

  setUnit(unit);
  renderRecents();
})();
