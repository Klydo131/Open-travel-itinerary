# ✈ Open Travel Itinerary

A free, open-source, platform-independent travel planning app that runs entirely in the browser — no server, no sign-up, no data sent anywhere.

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

---

## Features

| Feature | Description |
|---|---|
| 📅 **Day-by-day Itinerary** | Plan activities by day, time, and type |
| 💰 **Budget Tracker** | Track expenses per category with a visual progress bar |
| 🧳 **Packing List** | Pre-seeded checklist with custom item support |
| 🗺️ **Maps** *(optional)* | Pins all activity locations — bring your own Google Maps API key |
| 🌤️ **Weather** *(optional)* | 5-day forecast — bring your own OpenWeatherMap API key |
| 📤 **Export** | Download your itinerary as a plain-text file |
| 🌙 **Dark Mode** | Automatically follows your OS preference |
| 📱 **Responsive** | Works on desktop, tablet, and mobile |

All data is stored in your browser's **localStorage** — nothing leaves your device unless you export it.

---

## Quick Start

No build step required. Just open the file.

```bash
# Clone the repo
git clone https://github.com/Klydo131/Open-travel-itinerary.git
cd Open-travel-itinerary

# Open in browser (any method works)
open index.html          # macOS
start index.html         # Windows
xdg-open index.html      # Linux
```

Or serve it with any static file server:

```bash
# Python 3
python -m http.server 8080

# Node.js (npx, no install needed)
npx serve .

# VS Code – use the Live Server extension
```

Then open `http://localhost:8080` in your browser.

---

## Adding API Keys (Optional)

All external integrations are **opt-in**. The app is fully functional without them.

### Setup

```bash
# Copy the example config
cp config.example.js config.js
```

Then edit `config.js` and fill in the keys you want:

```js
window.TRAVEL_CONFIG = {
  googleMapsApiKey:  "YOUR_GOOGLE_MAPS_KEY",
  openWeatherApiKey: "YOUR_OPENWEATHER_KEY",
  currencyApiKey:    "",          // optional
  defaultCurrency:   "USD",
  temperatureUnit:   "metric",    // or "imperial"
};
```

> **Important:** `config.js` is listed in `.gitignore` — it will never be accidentally committed.

### Getting API keys

| Integration | Where to get a key | Free tier |
|---|---|---|
| Google Maps | [console.cloud.google.com](https://console.cloud.google.com/) | Yes (with billing enabled) |
| OpenWeatherMap | [openweathermap.org/api](https://openweathermap.org/api) | Yes (1,000 calls/day) |
| Exchange Rates | [exchangerate-api.com](https://www.exchangerate-api.com/) | Yes (1,500 calls/month) |

---

## Project Structure

```
Open-travel-itinerary/
├── index.html            # App entry point — open this in a browser
├── config.example.js     # Copy → config.js and add your API keys
├── .gitignore            # Excludes config.js from git
├── css/
│   └── style.css         # All styles (CSS variables, dark mode, responsive)
├── js/
│   ├── storage.js        # localStorage abstraction
│   ├── trips.js          # Trip CRUD, dashboard, export
│   ├── itinerary.js      # Day-by-day activity planner
│   ├── budget.js         # Expense tracker
│   ├── packing.js        # Packing list
│   ├── maps.js           # Google Maps integration (optional)
│   ├── weather.js        # OpenWeatherMap integration (optional)
│   └── app.js            # Main controller — wires everything together
└── LICENSE               # MIT
```

---

## Customising & Extending

The codebase is intentionally minimal and dependency-free. Each module (`trips.js`, `budget.js`, etc.) is self-contained and exports a plain object — easy to read and modify.

**Want to swap localStorage for a backend?** Edit `js/storage.js` — only that file needs to change. Everything else calls `Storage.*` methods.

**Want a different map provider?** Edit `js/maps.js`. The rest of the app doesn't care.

**Want to add a new tab?** Add the panel to `index.html`, add a `switchTab` case in `app.js`, and create a new module.

---

## Browser Support

Any modern browser with ES6 and localStorage support:

| Browser | Minimum version |
|---|---|
| Chrome / Edge | 80+ |
| Firefox | 75+ |
| Safari | 13.1+ |
| Mobile Chrome/Safari | Any current version |

---

## Contributing

Contributions are welcome! See [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

---

## License

[MIT](LICENSE) — free to use, modify, and distribute.
