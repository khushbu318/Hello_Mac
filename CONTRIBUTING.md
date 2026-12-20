# Contributing to Hello_Mac

Thanks for helping make Hello_Mac clearer and more accurate! Every pull request should keep these principles intact:

1. **No invented facts.** Verify macOS items against [Apple Support](https://support.apple.com) and VS Code items against the [official VS Code default keybindings](https://code.visualstudio.com/docs/reference/default-keybindings). If you cannot verify an item on official docs or real hardware, set `"verified": false` and add a helpful `"verifyNote"`.
2. **Keep it beginner-friendly and honest.** Write plain, calm explanations. Mention when a setting is optional, when a command has no default shortcut, and never recommend third-party cleaner, booster, or antivirus apps.
3. **Safety first.** Any step that can erase or change disks must lead with a Time Machine backup warning and include an undo path.
4. **No external dependencies.** Do not add CDNs, external fonts, trackers, cookies, or build tools.
5. **Relative paths only.** Keep all links/assets relative (`./...`) so GitHub Pages under `/Hello_Mac/` keeps working.

---

## JSON Schemas (Summary)

Every file in `data/` uses this top-level envelope:

```json
{
  "schemaVersion": "1.0",
  "verifiedFor": { "macos": "macOS Tahoe 26 (26.7.4)" },
  "lastChecked": "YYYY-MM-DD"
}
```

### Shortcut Entry (`data/mac-shortcuts.json`, `data/vscode-shortcuts.json`)

```json
{
  "id": "unique-kebab-id",
  "category": "existing-category-id",
  "action": "Short action title",
  "description": "One plain sentence explaining what it does.",
  "keys": ["⇧", "⌘", "P"],
  "keyText": "Shift + Command + P",
  "copyText": "⇧⌘P (Command Palette)",
  "fallback": "Optional menu or Command Palette path",
  "aliases": ["optional search synonym"],
  "beginnerFive": false,
  "minMacOS": "15",
  "verified": true,
  "verifiedVersion": "VS Code 1.151",
  "verifyNote": "Optional note shown if verified is false",
  "sourceUrl": "https://official-docs-url"
}
```

Use `"keys": []` when a command has no universal default shortcut, and explain the menu or Command Palette path inside `"fallback"`.

### Settings / Checklist / Tips Entry (`data/settings.json`, `data/setup-checklist.json`, `data/tips.json`)

```json
{
  "id": "unique-kebab-id",
  "category": "Security & Privacy",
  "title": "Short title",
  "menuPath": "System Settings → ...",
  "summary": "Plain explanation.",
  "why": "One short line explaining why it matters.",
  "priority": "must | recommended | optional",
  "appliesTo": "all",
  "minMacOS": "13",
  "maxMacOS": "14",
  "isMyth": false,
  "verified": true,
  "verifiedVersion": "macOS 13–26",
  "sourceUrl": "https://support.apple.com/..."
}
```

`appliesTo` accepts `"all"` or an array of model IDs / tags from `data/models.json` (for example `["air", "fanless"]` or `["mba-m5"]`). `maxMacOS` is optional.

### Model Entry (`data/models.json`)

```json
{
  "id": "mba-m5",
  "name": "MacBook Air (M5, 24GB / 1TB reference)",
  "family": "air",
  "chip": "M5",
  "cooling": "fanless",
  "hasMagSafe": true,
  "hasProMotion": false,
  "hasHighPowerMode": false,
  "tags": ["air", "m5", "apple-silicon", "fanless", "magsafe"],
  "reference": true,
  "notes": "Short hardware summary."
}
```

### Guide Files (`battery.json`, `heat.json`, `partition.json`, `habits.json`)

Follow the existing object structure in each file:
- `battery.json`: `tldr`, `sections` (`title`, `items[]`), `sources`
- `heat.json`: `tldr`, `normalVsCheck`, `activityMonitorTips`, `flowchartTitle`, `flowchart` (`step`, `title`, `action`, `branch`), `sources`
- `partition.json`: `quickAnswer`, `backupWarning`, `apfsDiagram`, `comparison`, `stepsAddVolume`, `undoSteps`, `sources`
- `habits.json`: `routines` (`id`, `label`, `rrule`, `summary`, `tasks[]`)

---

## Testing Your Change

1. Validate JSON formatting (for example `python3 -m json.tool data/mac-shortcuts.json > /dev/null`).
2. Start a local server (`python3 -m http.server 8000`) and check both light and dark themes, narrow mobile width, keyboard tab navigation, and browser console for zero errors.
3. Open a pull request describing what you verified and linking the official Apple Support or VS Code source.
