# CLAUDE.md — Merge Warriors

This file provides guidance for AI assistants working in this codebase.

---

## Project Overview

**Merge Warriors** is a mobile-first browser game combining merge puzzle mechanics with idle RPG auto-battle. The player arranges weapons in a 4×4 grid, merging identical weapons to create more powerful ones, while heroes automatically attack enemies using the weapons placed on the grid.

- **Rendering:** PixiJS 7 (loaded from CDN — no npm install needed)
- **Language:** Vanilla JavaScript (ES6+, class-based OOP)
- **Target platforms:** Mobile browsers, Poki, CrazyGames (also works on desktop)
- **Orientation:** Portrait (9:16 aspect ratio, 720×1280 logical pixels)
- **Persistence:** localStorage
- **PWA:** Service Worker (`sw.js`) enables offline play

---

## Repository Structure

```
merge-warriors/
├── index.html          # Entry point; loads scripts in dependency order
├── manifest.json       # PWA manifest (portrait, standalone display)
├── sw.js               # Service Worker; network-first caching strategy
├── README.md           # Japanese-language project overview
└── src/
    ├── config.js       # All game constants (Object.freeze'd CONFIG object)
    ├── utils.js        # Pure utility functions (math, easing, formatting)
    ├── assets.js       # Procedural texture generation via PixiJS Graphics API
    ├── weapons.js      # Weapon tier helpers and stat lookups
    ├── grid.js         # 4×4 merge grid: drag-and-drop, merge logic, serialization
    ├── battle.js       # Auto-attack loop, enemy HP, stage progression
    ├── ui.js           # HUD, upgrade panel overlay, toast notifications
    ├── save.js         # localStorage persistence, offline progress calculation
    ├── ads.js          # Ad SDK abstraction (Poki / CrazyGames / standalone)
    └── game.js         # Main Game class; wires all subsystems together
```

### Script loading order (important — no module bundler)

`index.html` loads scripts in this exact order:

1. `config.js` — constants, no dependencies
2. `utils.js` — pure functions, no dependencies
3. `assets.js` — depends on PixiJS (loaded via CDN before this)
4. `weapons.js` — depends on `config.js`
5. `grid.js` — depends on `config.js`, `utils.js`, `assets.js`, `weapons.js`
6. `battle.js` — depends on `config.js`, `utils.js`
7. `ui.js` — depends on `config.js`, `utils.js`
8. `save.js` — depends on `config.js`
9. `ads.js` — no internal dependencies
10. `game.js` — depends on everything above

When adding new source files, insert them into `index.html` in dependency order.

---

## Development Workflow

### Running locally

No build step is required. Serve files with any HTTP server:

```bash
python3 -m http.server 8080
# Open http://localhost:8080
```

Or use any static file server (VS Code Live Server, `npx serve`, nginx, etc.).

### No npm / no build tooling

There is **no `package.json`**, no webpack, no TypeScript compiler. Do not add a build system unless explicitly requested. All source files are loaded directly by the browser.

### Debugging

The entire game object is accessible from the browser console:

```js
window.game          // Main Game instance
window.game.grid     // Grid subsystem
window.game.battle   // Battle subsystem
window.game.gold     // Current gold amount
window.game.upgrades // Current upgrade levels
```

Use `DevTools → Application → Local Storage` to inspect or clear save data.

### No automated tests

There is currently no test suite. Testing is done via manual browser play and console inspection. Do not add test frameworks without explicit instruction.

---

## Architecture

### Class-based subsystem design

Each major concern is a class. `Game` owns all subsystems and wires them together:

```
Game
├── PixiJS Application (renderer)
├── Grid     — 4×4 merge puzzle, drag-and-drop, weapon placement
├── Battle   — auto-attack timer, enemy HP, stage/boss logic
├── UI       — HUD display, upgrade panel, toast notifications
├── SaveManager — serialization, auto-save, offline earnings
└── AdManager   — Poki / CrazyGames SDK abstraction
```

### Data flow

1. User drags a weapon cell in `Grid`.
2. On valid merge, `Grid` calls `game.onWeaponMerged(tier)`.
3. `Game` updates stats and recalculates `Battle.totalDamage`.
4. `Battle.update()` runs on every PixiJS ticker tick (~60 FPS) and fires attacks at `CONFIG.BALANCE.ATTACK_INTERVAL` ms intervals.
5. Enemy death triggers `Battle.nextStage()` → `UI` refreshes.
6. `SaveManager` auto-saves every 30 seconds and on page hide/unload.

### State management

All mutable game state lives on the `Game` instance (`gold`, `upgrades`, `stats`, `currentStage`, etc.). Subsystems expose `serialize()` / `deserialize()` methods for save/load.

### Procedural assets

All visual assets are generated at runtime by `Assets.init()` using the PixiJS Graphics API. There are **no image files** in the repo. This keeps the total package size under 8 MB (required by Poki). Do not add external image assets without carefully checking bundle size.

---

## Key Configuration (`src/config.js`)

All game constants live in the globally-available `CONFIG` object, which is frozen with `Object.freeze`. **Never mutate `CONFIG` at runtime.**

Important sections:

| Key | Description |
|-----|-------------|
| `CONFIG.GAME_WIDTH / GAME_HEIGHT` | Logical canvas size (720×1280) |
| `CONFIG.GRID_SIZE` | 4 (4×4 grid) |
| `CONFIG.WEAPON_TIERS` | Array of 11 tiers: name, emoji, damage, color |
| `CONFIG.BALANCE` | Enemy HP scaling, gold rates, attack interval, boss multiplier |
| `CONFIG.UPGRADES` | Base cost, cost scale, max level, and value per level for each upgrade |
| `CONFIG.ANIMATION` | Durations (ms) for merge, attack, popup animations |
| `CONFIG.STORAGE_KEY` | `'mergeWarriors_v1'` — localStorage key |

To tune game balance, edit only `CONFIG.BALANCE` and `CONFIG.UPGRADES`. Avoid hardcoding values elsewhere.

---

## Coding Conventions

### Naming

| Scope | Convention | Example |
|-------|-----------|---------|
| Classes | PascalCase | `Grid`, `SaveManager` |
| Constants / config keys | UPPER_SNAKE_CASE | `CONFIG.GAME_WIDTH` |
| Variables & functions | camelCase | `dragStartCell`, `calculateDamage` |
| Texture cache keys | snake_case with type prefix | `weapon_0`, `cellHighlight` |

### Style rules

- Use ES6+ features (classes, arrow functions, template literals, destructuring).
- Keep files focused on their single responsibility (see structure above).
- Add new constants to `config.js`; never hardcode magic numbers in logic files.
- Keep utility functions pure (no side effects) in `utils.js`.
- Do not introduce external libraries without discussion — bundle size matters.

### PixiJS patterns

- Create sprites from cached textures in `Assets.textures`, not from raw Graphics objects in hot paths.
- Attach interactive elements with `sprite.eventMode = 'static'` and `sprite.cursor = 'pointer'`.
- Use `app.ticker.add(callback)` for per-frame updates; use `setTimeout` / `setInterval` sparingly.
- Easing helpers (`easeOutCubic`, `easeOutBounce`) are in `utils.js`.

---

## Game Mechanics Reference

### Weapon tiers (11 total)

Index 0 (Wooden Sword, damage 1) → Index 10 (Infinity Edge, damage 15 000). Merging two identical weapons produces the next tier. Tier data is in `CONFIG.WEAPON_TIERS`.

### Battle

- All weapons on the grid contribute damage; `Battle.totalDamage` is the sum.
- Attacks fire every `CONFIG.BALANCE.ATTACK_INTERVAL` ms (default 1 000 ms).
- Critical hits: rate and multiplier are driven by `UPGRADES.CRIT_RATE` / `CRIT_DAMAGE`.
- Enemy HP scales as `BASE_ENEMY_HP × ENEMY_HP_SCALE^stage`.
- Every 10th stage is a boss (`HP × BOSS_HP_MULTIPLIER`).

### Offline progress

Calculated in `SaveManager` on load: `gold += rate × bonusMultiplier × elapsed`, capped at `MAX_OFFLINE_HOURS` hours.

### Upgrades (5 types)

`START_LEVEL`, `CRIT_RATE`, `CRIT_DAMAGE`, `GOLD_BONUS`, `OFFLINE_BONUS`. Each has an exponential cost curve configured in `CONFIG.UPGRADES`.

---

## Ad SDK Integration (`src/ads.js`)

`AdManager` detects the hosting platform at runtime:

1. **Poki** — calls `PokiSDK.gameplayStart()` / `PokiSDK.gameplayStop()` and `PokiSDK.commercialBreak()`.
2. **CrazyGames** — uses `CrazyGames.SDK.game.gameplayStart()` etc.
3. **Standalone** — no-ops; the game works without any SDK present.

When adding ad break triggers, always go through `AdManager` methods rather than calling SDK globals directly.

---

## Deployment

| Target | How |
|--------|-----|
| Local dev | `python3 -m http.server 8080` |
| Vercel | `vercel` (zero-config, static files) |
| GitHub Pages | Push to `main`; enable Pages in repo settings |
| Poki | ZIP the project root; upload via Poki Developers portal (must be < 8 MB) |

The Service Worker (`sw.js`) uses a network-first caching strategy. Increment the cache version string in `sw.js` when deploying breaking changes to force cache invalidation.

---

## Branch & Commit Conventions

- Development happens on feature branches; `main`/`master` is the stable base.
- Write clear, imperative commit messages (e.g. `Add offline progress calculation`, `Fix merge animation timing`).
- Keep commits focused on a single change.

---

## What to Avoid

- **Do not** mutate `CONFIG` at runtime.
- **Do not** add image files — use the procedural asset system.
- **Do not** introduce a build system or bundler unless explicitly asked.
- **Do not** add npm dependencies; the project is intentionally dependency-free (CDN only).
- **Do not** hardcode balance numbers outside `config.js`.
- **Do not** call Poki/CrazyGames SDK globals directly — use `AdManager`.
- **Do not** break the script loading order in `index.html`.
