# Architecture Notes

Hello_Mac intentionally avoids frameworks, bundlers, and external CDNs so anyone can read, edit, and host it directly on GitHub Pages.

## Separation of Concerns

- **Content (`data/*.json`)**: All human-facing facts, shortcuts, warnings, and official doc references.
- **Design System (`assets/css/`)**:
  - `tokens.css` — palette, spacing, type scale, radii, shadows, and keycap styles.
  - `themes.css` — dark-mode overrides and toggle icon rules (`data-theme` + `prefers-color-scheme` fallback).
  - `base.css` — reset, focus outlines, skip link, and `prefers-reduced-motion`.
  - `layout.css` — sticky header, selector bar, tab bar, grids, and footer.
  - `components.css` — reusable cards, badges, callouts, keycaps, checklists, search modal, and toast.
- **Behavior (`assets/js/`)**: Small, single-purpose ES modules orchestrated by `main.js`.
  - `shortcuts.js` and `search.js` are shared between the macOS and VS Code tabs so both behave identically.
  - `store.js` isolates all `localStorage` access to three keys (`theme`, `model`/`os`, `checklist`).

## Sub-Path Compatibility (`/Hello_Mac/`)

Every stylesheet, script, icon, and JSON fetch uses a relative `./` path. There are no root-absolute `/assets/...` URLs, so the site works identically at `http://localhost:8000/`, `http://localhost:8000/Hello_Mac/`, and `https://khushbu318.github.io/Hello_Mac/`.
