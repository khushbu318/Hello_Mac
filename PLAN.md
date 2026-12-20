# Hello_Mac — Project Plan

> Status: **Approved** — single-page tabbed layout, tagline confirmed, GitHub repo `https://github.com/khushbu318/Hello_Mac`.
> Pages URL: `https://khushbu318.github.io/Hello_Mac/` · Issues URL: `https://github.com/khushbu318/Hello_Mac/issues`

---

## 1. Folder Structure

Built directly inside the current `Hello_Mac/` folder (no nested subfolder), using relative paths everywhere so everything works under `https://<user>.github.io/Hello_Mac/`.

```text
Hello_Mac/
├── index.html                    # Semantic shell, header, model/OS bar, tab bar, tab panels, footer
├── PLAN.md                       # This plan
├── README.md                     # Overview, screenshot placeholder, local server, editing, deploy, licence
├── CONTRIBUTING.md               # Contribution guide + simple JSON schema per data file
├── LICENSE                       # MIT License
├── .nojekyll                     # Disables Jekyll processing on GitHub Pages
├── .gitignore                    # Ignores .DS_Store, local temp files, editor state
├── .github/
│   └── workflows/
│       └── deploy.yml            # Official GitHub Pages Actions workflow (push to main)
├── assets/
│   ├── css/
│   │   ├── tokens.css            # Colours, spacing, radius, shadows, type scale (light + dark vars)
│   │   ├── themes.css            # Theme switching rules (data-theme + prefers-color-scheme)
│   │   ├── base.css              # Reset, typography, focus rings, reduced-motion, utilities
│   │   ├── layout.css            # Sticky top bar, responsive container, tab bar, grids, footer
│   │   └── components.css        # Keycaps, cards, checklists, search bar, filters, badges, modals
│   ├── js/
│   │   ├── main.js               # Entry point: loads data safely, wires modules, error fallback UI
│   │   ├── store.js              # Tiny localStorage wrapper (theme, model/OS, checklist progress only)
│   │   ├── theme.js              # Dark/light toggle + prefers-color-scheme sync (zero-flash init)
│   │   ├── tabs.js               # Accessible ARIA tab navigation + URL hash sync
│   │   ├── selector.js           # Mac model & macOS version selector + filtering helper
│   │   ├── search.js             # Shared client-side search engine (used by both cheat sheets + global)
│   │   ├── shortcuts.js          # Reusable shortcut sheet renderer (categories, keycaps, copy button)
│   │   ├── checklist.js          # Reusable interactive checklist with saved progress + reset
│   │   ├── reminders.js          # Care routine renderer, copy-ready text, and .ics calendar export
│   │   └── sections.js           # Renders settings, battery, heat, partition, tips, and disclaimer
│   └── icons/
│       └── favicon.svg           # Original minimal geometric laptop icon (no Apple/Microsoft logos)
├── data/
│   ├── models.json               # MacBook Air/Pro (M1–M5) & macOS versions + metadata
│   ├── setup-checklist.json      # First-day setup checklist items
│   ├── settings.json             # Settings advice with model/OS applicability, priority, and "why"
│   ├── mac-shortcuts.json        # Categorised macOS shortcuts with symbols, names, verification flags
│   ├── vscode-shortcuts.json     # Categorised VS Code (Mac) shortcuts + Beginner Five + notes
│   ├── battery.json              # Charging, Optimised Battery Charging, Low Power Mode, myths
│   ├── heat.json                 # Normal vs hot, Activity Monitor checks, flowchart-style fix checklist
│   ├── partition.json            # APFS containers vs volumes, TL;DR answer, backup-first steps, undo
│   ├── habits.json               # Daily / weekly / monthly / every-few-months routines + reminder specs
│   └── tips.json                 # Beginner tips, common mistakes, and myths
└── docs/
    └── architecture.md           # Brief note on data-driven structure, relative paths, and verification
```

---

## 2. Tabs / Sections

*(Confirmed: single-page app with hash-routed ARIA tabs so global search, theme, and model/OS state stay instant with zero reloads.)*

1. **Start Here** — Welcome, reference device note (MacBook Air M5, 24GB RAM, 1TB, macOS Tahoe), interactive first-day setup checklist (updates, Apple Account & iCloud, FileVault, Find My, Touch ID, Time Machine, password manager, trusted app sources).
2. **Settings** — Filterable recommendations adapted to the chosen Mac model and macOS version (`must` / `recommended` / `optional`), each with a short "why" line and menu path.
3. **macOS Shortcuts** — Searchable (by action or key), filterable by category (Finder, text editing, screenshots, window management, Spotlight, Safari & browser, system), with Mac keycap symbols + names (`⌘` Command, `⌥` Option, `⌃` Control, `⇧` Shift, `Fn`), copy buttons, and verification flags.
4. **VS Code** — Dedicated tab sharing the exact same shortcut component and search module. Covers all 10 required categories (Getting around, Layout & windows, View & display, Editing, Multi-cursor & selection, Search & replace, Code navigation, Terminal, Git basics, Debugging), highlights a **Beginner Five** box, explains Keyboard Shortcuts editor/rebinding, and honestly calls out settings without default shortcuts.
5. **Battery** — Practical charging habits, Optimised Battery Charging, Low Power Mode, staying plugged in, top battery drains, and honest myth-busting.
6. **Heat** — What is normal vs worth checking, how to inspect Activity Monitor, and a step-by-step "My Mac is hot" flowchart-style checklist.
7. **Disk Partition** — Clear 2-line answer up front (usually not needed on Apple Silicon thanks to APFS containers & volumes), exceptions, reasoning, backup-first warning, safe Disk Utility steps, and undo/delete-volume path.
8. **Care & Reminders** — Daily, weekly, monthly, and every-few-months routines with copy-ready reminder text and a downloadable `.ics` calendar file (no server, no browser notifications API).
9. **Tips & Myths** — Common beginner mistakes, honest advice (no third-party cleaner/booster/antivirus apps), and quick wins filtered by model/OS where relevant.
10. **Global Search** — Sticky search trigger (`⌘K` or `/` or button) searching across every tab, checklist, shortcut, setting, and tip with instant jump-to-section results.

Footer includes: independent/non-affiliated disclaimer, `localStorage` transparency note, *"Last verified for macOS `<version>` and VS Code `<version>`"*, and a **Report a mistake** link to GitHub Issues.

---

## 3. Data Model

All content lives in `data/*.json` so updating a tip or shortcut never requires editing JS or HTML.

- **Shared metadata envelope** (on every JSON file):
  - `schemaVersion`: string (e.g. `"1.0"`)
  - `verifiedFor`: object (e.g. `{ "macos": "...", "vscode": "..." }`)
  - `lastChecked`: ISO date string
  - `items`: array of entries
- **Shortcut entries** (`mac-shortcuts.json`, `vscode-shortcuts.json`):
  - `id`, `category`, `action`, `description` (one plain line)
  - `keys`: array of key tokens (e.g. `["⌘", "⇧", "P"]`) + `keyText` for search/copy (e.g. `"Command + Shift + P"`)
  - `fallback`: optional string (menu / Command Palette path when no default shortcut exists)
  - `beginnerFive`: boolean (VS Code only)
  - `verified`: boolean + `verifiedVersion`: string + `verifyNote`: optional string
  - `sourceUrl`: official Apple Support or VS Code docs reference URL
- **Settings & Tips entries** (`settings.json`, `tips.json`, `setup-checklist.json`):
  - `id`, `title`, `summary`, `why`, `menuPath` (optional), `steps` (optional)
  - `appliesTo`: array of model IDs or `"all"` (e.g. `["mba-m5", "mbp-m4", ...]` or `"all"`)
  - `minMacOS`: string (e.g. `"14"`, `"15"`, `"26"`)
  - `priority`: `"must" | "recommended" | "optional"`
  - `isMyth`: boolean (optional, for myths section)
  - `verified`: boolean + `verifiedVersion`: string + `sourceUrl`
- **Models & OS** (`models.json`):
  - `models`: Apple Silicon MacBook Air (M1–M5) & MacBook Pro (13"/14"/16", M1–M5 families) with capabilities flags (e.g. `fanless`, `hasProMotion`, `hasMagsafe`, `hasNotch`)
  - `osVersions`: macOS Tahoe (reference) plus clearly marked older versions (macOS Sequoia, Sonoma, Ventura)
- **Guides** (`battery.json`, `heat.json`, `partition.json`, `habits.json`):
  - Structured sections, cards, flowchart decision steps, backup-first warning blocks, and recurrence metadata (`FREQ=DAILY|WEEKLY|MONTHLY`) used to generate `.ics` files client-side.

---

## 4. Design Tokens & Visual Direction

Calm, spacious, Apple-inspired documentation aesthetic using **zero external fonts or CDNs**:

- **Typography**: `-apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", system-ui, sans-serif` (prose) and `ui-monospace, "SF Mono", Menlo, monospace` (paths/code/key tokens).
- **Scale**: Fluid, readable type scale (`0.8125rem` meta to `2rem` hero title), generous `1.6` body line-height, `max-width: 1120px` container.
- **Colour Palette (Light / Dark, WCAG AA checked)**:
  - Surface canvas: `#F5F5F7` / `#0E0E10`
  - Surface elevated card: `#FFFFFF` / `#18181C`
  - Primary text: `#1D1D1F` / `#F5F5F7`
  - Secondary text: `#515154` / `#A1A1A6`
  - Border subtle: `#D2D2D7` / `#2E2E33`
  - Accent (calm blue): `#0066CC` / `#4DA3FF`
  - Semantic: Must/Warning/Backup (`#B45309` / `#F59E0B`), Safe/Verified (`#15803D` / `#4ADE80`), Optional/Neutral (`#515154` / `#A1A1A6`)
- **Keycap Badges**: Subtle 3D bottom border, soft gradient/surface contrast, crisp alignment in both light and dark modes, paired with accessible `aria-label` key names.
- **Spacing & Radius**: 4px base grid (`--space-1` to `--space-12`), rounded cards (`14px`), pills (`999px`), soft elevation shadows, subtle `180ms ease` transitions disabled under `prefers-reduced-motion: reduce`.
- **Zero-flash theming**: Tiny inline `<script>` in `<head>` reads `localStorage` / `prefers-color-scheme` and sets `data-theme` before first paint.

---

## 5. Order of Work (Small, Clean Commits)

1. `git init` & scaffold repository files, `.gitignore`, `.nojekyll`, `LICENSE`, design tokens & base layout shell.
2. Theme toggle (`theme.js`, `themes.css`, zero-flash `<head>` script).
3. Accessible tabs & navigation (`tabs.js`, responsive sticky nav).
4. Model & macOS selector (`models.json`, `selector.js`, `store.js`).
5. Reusable shortcut sheet + search module (`search.js`, `shortcuts.js`) + `mac-shortcuts.json`.
6. VS Code shortcut tab (`vscode-shortcuts.json` — all 10 categories + Beginner Five + honesty notes).
7. Start Here checklist (`setup-checklist.json`, `checklist.js`) & adaptive Settings guide (`settings.json`).
8. Battery guide (`battery.json`) & Heat guide (`heat.json` with flowchart-style checklist).
9. Disk Partition guide (`partition.json` with APFS explainer, backup warning, Disk Utility steps, undo path).
10. Care habits & reminders (`habits.json`, `reminders.js` with copy text + `.ics` download).
11. Tips & common mistakes (`tips.json`).
12. Global search modal across all sections.
13. Content accuracy pass: verify macOS items against Apple Support docs and VS Code items against VS Code docs; flag anything unverified as *"verify on your Mac"*.
14. Quality checks: keyboard nav, ARIA, contrast, mobile layout, zero console errors, friendly fetch-error fallback, relative link check, `/Hello_Mac/` sub-path test.
15. GitHub Actions deploy workflow (`.github/workflows/deploy.yml`) + `README.md`, `CONTRIBUTING.md`, `docs/architecture.md`.

---

## 6. Guardrails

- No external CDNs, trackers, analytics, cookies, or third-party scripts/fonts.
- Relative paths everywhere for `/Hello_Mac/` sub-path compatibility.
- Original prose and original SVG icons; no Apple or Microsoft logos or copied text.
- `localStorage` stores **only**: theme, selected Mac model/macOS version, and checklist progress.
- Backup-first warnings and undo paths on anything that touches disks or data.
- Never recommend third-party cleaner, booster, or antivirus apps.
- Never invent shortcuts, menu paths, or hardware/battery claims; unverified items get a visible *"verify on your Mac"* badge.
