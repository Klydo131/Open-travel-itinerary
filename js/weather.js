/**
 * weather.js – Optional OpenWeatherMap 5-day forecast
 *
 * Requires: openWeatherApiKey set in config.js
 */

const Weather = (() => {

  const WMO_ICONS = {
    '01': '☀️', '02': '⛅', '03': '☁️', '04': '☁️',
    '09': '🌧️', '10': '🌦️', '11': '⛈️', '13': '❄️', '50': '🌫️',
  };

  function hasKey() {
    return !!(window.TRAVEL_CONFIG && window.TRAVEL_CONFIG.openWeatherApiKey);
  }

  function init(tripId) {
    const placeholder = document.getElementById('weatherPlaceholder');
    const dataEl      = document.getElementById('weatherData');

    if (!hasKey()) {
      placeholder.hidden = false;
      dataEl.hidden      = true;
      return;
    }

    const trip = Storage.getTrip(tripId);
    if (!trip) return;

    placeholder.hidden = true;
    dataEl.hidden      = false;
    dataEl.innerHTML   = '<p style="color:var(--text-muted);text-align:center;padding:2rem">Loading forecast…</p>';

    const unit = (window.TRAVEL_CONFIG.temperatureUnit === 'imperial') ? 'imperial' : 'metric';
    const sym  = unit === 'imperial' ? '°F' : '°C';
    const url  = `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(trip.destination)}&appid=${window.TRAVEL_CONFIG.openWeatherApiKey}&units=${unit}&cnt=40`;

    fetch(url)
      .then(r => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then(data => renderForecast(data, sym, trip.destination))
      .catch(err => {
        dataEl.innerHTML = `<p style="color:var(--color-danger);text-align:center;padding:2rem">
          Could not load weather for <strong>${Trips.escHtml(trip.destination)}</strong>.<br>
          <small>Check your API key and destination spelling.</small></p>`;
        console.error('Weather fetch error:', err);
      });
  }

  function renderForecast(data, sym, destination) {
    const dataEl = document.getElementById('weatherData');

    // Pick one reading per day (noon local time)
    const byDay = {};
    data.list.forEach(entry => {
      const date = entry.dt_txt.slice(0, 10);
      if (!byDay[date]) byDay[date] = [];
      byDay[date].push(entry);
    });

    const days = Object.keys(byDay).slice(0, 5);

    const cards = days.map(date => {
      const entries = byDay[date];
      const noon = entries.find(e => e.dt_txt.includes('12:00')) || entries[0];
      const temp  = Math.round(noon.main.temp);
      const desc  = noon.weather[0].description;
      const icon  = noon.weather[0].icon.slice(0, 2);
      const emoji = WMO_ICONS[icon] || '🌡️';
      const dayLabel = new Date(date + 'T00:00:00').toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });

      return `
        <div class="weather-card">
          <div class="w-day">${dayLabel}</div>
          <div class="w-icon">${emoji}</div>
          <div class="w-temp">${temp}${sym}</div>
          <div class="w-desc">${desc}</div>
        </div>`;
    }).join('');

    dataEl.innerHTML = `
      <div style="margin-bottom:.75rem">
        <strong>5-Day Forecast for ${Trips.escHtml(destination)}</strong>
        <span style="color:var(--text-muted);font-size:.8rem;margin-left:.5rem">via OpenWeatherMap</span>
      </div>
      <div class="weather-grid">${cards}</div>
    `;
  }

  return { init, hasKey };
})();
