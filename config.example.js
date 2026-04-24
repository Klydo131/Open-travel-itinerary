/**
 * Open Travel Itinerary – User Configuration
 *
 * SETUP INSTRUCTIONS:
 *   1. Copy this file and rename it to `config.js`
 *   2. Fill in your own API keys below
 *   3. Never commit config.js — it is listed in .gitignore
 *
 * All integrations are OPTIONAL. The app works fully offline
 * without any API keys using localStorage.
 */

window.TRAVEL_CONFIG = {

  // ─── Google Maps ────────────────────────────────────────────────────────────
  // Get a key at: https://console.cloud.google.com/
  // Enable: Maps JavaScript API, Places API, Geocoding API
  googleMapsApiKey: "",

  // ─── OpenWeatherMap ──────────────────────────────────────────────────────────
  // Get a free key at: https://openweathermap.org/api
  openWeatherApiKey: "",

  // ─── Currency Exchange (optional) ────────────────────────────────────────────
  // Get a free key at: https://exchangeratesapi.io/  or  https://www.exchangerate-api.com/
  currencyApiKey: "",

  // ─── App Settings ────────────────────────────────────────────────────────────
  defaultCurrency: "USD",       // e.g. "USD", "EUR", "PHP", "GBP"
  temperatureUnit: "metric",    // "metric" (°C) or "imperial" (°F)
  dateFormat: "MM/DD/YYYY",     // "MM/DD/YYYY" | "DD/MM/YYYY" | "YYYY-MM-DD"
};
