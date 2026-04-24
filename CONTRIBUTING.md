# Contributing to Open Travel Itinerary

Thank you for considering a contribution! This project is intentionally simple and dependency-free — please keep that spirit in mind.

---

## Ground Rules

- **No secrets in code.** Never commit API keys, tokens, or credentials. `config.js` is gitignored for this reason.
- **No required dependencies.** The app must run by opening `index.html` directly in a browser — no npm install, no build step.
- **Platform-free.** Code must work on Windows, macOS, and Linux without modification.
- **Vanilla JS only** for core modules. External libraries are fine only in truly optional integrations (like Maps), loaded dynamically after the user supplies a key.

---

## Getting Started

```bash
git clone https://github.com/Klydo131/Open-travel-itinerary.git
cd Open-travel-itinerary
cp config.example.js config.js   # optional — only if testing API integrations
open index.html
```

No build required.

---

## How to Contribute

1. **Fork** the repository and create a branch from `main`:
   ```bash
   git checkout -b feature/my-feature
   ```

2. **Make your changes.** Keep commits focused and well-described.

3. **Test manually** in at least Chrome and Firefox. Check mobile viewports too.

4. **Open a Pull Request** against `main` with a clear description of what changed and why.

---

## Types of Contributions Welcome

- 🐛 Bug fixes
- 🌐 New currency / language support
- 📱 Responsive / accessibility improvements
- 🔌 New optional integrations (weather, maps, currency exchange) — must be opt-in via `config.js`
- 📖 Documentation improvements
- 🎨 UI / UX improvements that keep the CSS-variables-based theming system

---

## Code Style

- **No build tools or transpilers** — write standard ES6+ that browsers support natively.
- Use `const` and `let`; no `var`.
- Each module is an IIFE returning a plain object (`const MyModule = (() => { ... })()`).
- Keep functions short and named descriptively.
- No comments explaining *what* code does — only *why* when it's non-obvious.

---

## Reporting Issues

Please open a GitHub Issue with:
- What you expected to happen
- What actually happened
- Browser and OS version
- Steps to reproduce

---

## Questions?

Open a Discussion on GitHub — happy to help.
