# Hello_Mac

> A calm, practical guide for first-time Mac users and beginner coders.

Live site (once GitHub Pages is enabled): **https://khushbu318.github.io/Hello_Mac/**

![Hello_Mac screenshot placeholder — replace with a light/dark screenshot once live](docs/screenshot-placeholder.txt)

---

## Features

- **Zero dependencies, no build step** — plain HTML, CSS, and vanilla ES modules with system fonts and inline SVG icons. No trackers, no cookies, no external CDNs.
- **Light & dark mode** — follows `prefers-color-scheme`, saves your choice in `localStorage`, and initializes before first paint to prevent theme flashing.
- **Model & macOS selector** — pick your Apple Silicon MacBook Air or Pro (M1–M5) and macOS version (macOS Tahoe 26 reference, plus Sequoia 15, Sonoma 14, and Ventura 13). Settings, heat notes, and tips adapt automatically.
- **First-day setup checklist** — interactive checklist (updates, Apple Account & iCloud, FileVault, Find My, Touch ID, Time Machine, password manager, trusted app sources) with saved progress.
- **macOS keyboard shortcut cheat sheet** — searchable by action or key, filterable across Finder, text editing, screenshots, window management/tiling, Spotlight, Safari, and system, with Mac keycap symbols and copy buttons.
- **VS Code on Mac tab** — shares the exact same reusable shortcut component and search module. Covers all 10 everyday coding categories (Getting Around, Layout & Windows, View & Display, Editing, Multi-cursor & Selection, Search & Replace, Code Navigation, Terminal, Git Basics, Debugging), includes a **Beginner Five** box, explains how to inspect or rebind keys (`⌘K ⌘S`), and honestly notes commands with no default shortcut.
- **Battery & Heat guides** — balanced charging habits based on official Apple Support docs, plus an Activity Monitor primer and step-by-step "my Mac is hot" flowchart checklist.
- **Disk Partition guide** — clear 2-line answer up front (usually not needed on Apple Silicon thanks to APFS containers & volumes), backup-first warning, safe Disk Utility steps, and an undo path.
- **Care Habits & Reminders** — daily, weekly, monthly, and every-3-months routines with copy-ready text and a downloadable `.ics` calendar file (no server or notification permissions needed).
- **Tips & Common Myths** — beginner pitfalls and honest advice (no third-party cleaner, booster, or antivirus apps).
- **Global Search (`⌘K`)** — search across every tab, checklist, shortcut, setting, and tip instantly.

---

## Run Locally

Because the site loads guide content from `data/*.json` using `fetch()`, opening `index.html` directly as a `file://` URL can be blocked by your browser. Run a simple local server from inside this folder instead:

```bash
python3 -m http.server 8000
```

Then open **http://localhost:8000/** in Safari, Chrome, or Firefox.

### Test the `/Hello_Mac/` GitHub Pages Sub-Path Locally

To mirror `https://khushbu318.github.io/Hello_Mac/` locally, start the server from the **parent** directory of `Hello_Mac`:

```bash
cd ..
python3 -m http.server 8000
```

Then open **http://localhost:8000/Hello_Mac/** and check that every tab, style, icon, and JSON file loads with no 404s.

---

## Edit Content (No Coding Required)

All guide text lives in `data/` as readable JSON files:

| File | What it controls |
| --- | --- |
| `data/models.json` | MacBook models & macOS versions in the selector dropdowns |
| `data/setup-checklist.json` | First-day setup checklist on Start Here |
| `data/settings.json` | Adaptive settings recommendations |
| `data/mac-shortcuts.json` | macOS keyboard shortcut cheat sheet |
| `data/vscode-shortcuts.json` | VS Code on Mac cheat sheet & Beginner Five |
| `data/battery.json` | Battery & charging guide |
| `data/heat.json` | Operating temperatures, Activity Monitor & hot-Mac checklist |
| `data/partition.json` | APFS container/volume guide & Disk Utility steps |
| `data/habits.json` | Daily/weekly/monthly/quarterly care routines (`.ics` export) |
| `data/tips.json` | Beginner tips, mistakes & myth checks |

### Add a New Mac Model

Add an entry to `models` in `data/models.json` with a unique `id`, `name`, `family` (`"air"` or `"pro"`), `cooling` (`"fanless"` or `"active"`), and `tags` (for example `["air", "apple-silicon", "fanless", "magsafe"]`).

### Add a macOS or VS Code Shortcut

Add an object to `items` in `data/mac-shortcuts.json` or `data/vscode-shortcuts.json` using an existing `category` id, `action`, `description`, `keys` array (symbols like `["⇧", "⌘", "P"]` or `[]` if no default shortcut exists), `keyText`, `verified`, `verifiedVersion`, and an official `sourceUrl`. See [CONTRIBUTING.md](CONTRIBUTING.md) for the exact schema.

---

## Deploy to GitHub Pages

This repo includes `.github/workflows/deploy.yml`, which deploys the site automatically on every push to `main`.

One-time setup:

1. Push this repo to GitHub (`git push -u origin main`).
2. Open your repo on GitHub → **Settings** → **Pages**.
3. Under **Build and deployment → Source**, choose **GitHub Actions**.
4. Wait ~1 minute for the **Deploy to GitHub Pages** workflow to finish under the **Actions** tab.
5. Visit **https://khushbu318.github.io/Hello_Mac/**.

---

## Privacy & Independence

- **Privacy:** Zero cookies, trackers, analytics, or backend requests. Browser `localStorage` stores *only* your theme choice, selected Mac model/macOS version, and checklist progress.
- **Disclaimer:** Hello_Mac is an independent open-source guide and is not affiliated with, endorsed by, or sponsored by Apple Inc. or Microsoft Corporation.
- **Found a mistake?** Open an issue at [github.com/khushbu318/Hello_Mac/issues](https://github.com/khushbu318/Hello_Mac/issues).

---

## Licence

Released under the [MIT License](LICENSE).
