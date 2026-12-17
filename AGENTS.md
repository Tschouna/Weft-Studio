# Working on Weft Studio

A guide for whoever works on this repository next, person or AI coding agent. Read it before changing
anything. The README says what the app does for its users; this file says how it is built, what the owner
cares about, and how a change gets from here to the installed app.

## What this repository holds

- **Weft Studio** (everything outside `lichtblick/`): a Windows desktop app (Electron) for designing
  3D-printable homeware and wall panels, with a browser build of the same code.
- **Lichtblick** (`lichtblick/`): a separate phone web app for photographers, with its own README and its
  own workflow (`.github/workflows/lichtblick.yml`). Nothing below applies to it.

## What the owner cares about

- **Everything prints without supports.** Overhangs stay at 45° or less, every mesh is closed
  (watertight), and every part comes out oriented for printing. The print check in the app says so, and
  the tests prove it. The one accepted exception is the closed globe lamp, and the app says it needs
  supports.
- **Bold, expensive-looking designs.** Smooth surfaces, crisp edges, no noisy or jagged geometry. Look at
  renders before calling a design done.
- **Plain words in the app.** Every control has a short note in full sentences, no jargon, sizes in mm
  (metres for huge panels). British spelling (colour, centre). Follow the tone of the existing notes and
  CHANGELOG entries.
- **Old designs keep opening.** Saved `.weft` designs and saved panels must still load after a change:
  `normalizePanel` (panels) and `openDesign` with `keepWatertight` (studio) fill in and migrate old values. When
  something is renamed, keep an alias (see `MOSS_ALIAS` in `app/panel.js`).

## Map of the code

| Path | What it is |
|---|---|
| `app/engine.js` | Studio geometry: silhouettes, cross-sections, the textures and openwork, even sizing, domed bottoms, wall planters, inserts, lids, lamps, the mesher, overhang checks. Pure functions, no DOM. `generate(params, quality)` is the entry point. `ENGINE_VERSION` must equal the package version. |
| `app/worker.js` | Runs the engine off the main thread. The app starts two: `quick` for drafts while a slider moves (and Collection thumbnails), `engine` for full builds and exports. |
| `app/app.js` | Studio UI: controls, the three.js view, handles, dimensions, Collection (thumbnails drawn lazily and cached in IndexedDB, keyed by `ENGINE_VERSION`), saving, export, slicer hand-off. |
| `app/presets.js` | The Collection pieces and object defaults. |
| `app/panel.js` | Panels geometry: outlines, the panel patterns, moss tray landscapes (`MOSS_PATTERNS`), tile planning (`planPanel`), the tile mesher (`meshBody`), print checks (`panelChecks`), huge pieces (`HUGE_MAX`). |
| `app/panels.js` | Panels UI: panes, starting panels (`PANEL_PRESETS`), swatches, its own three.js view, export (tiles, maps, row-batched downloads for big pieces). |
| `app/panel-worker.js` | Runs panel builds off the main thread. |
| `app/qol.js` | Getting round quickly: builds the search palette's contents, the shortcut list (`?`), the keys that work in both builds (1–5, F, Ctrl+Y, and in the browser Ctrl+K, S, E, D, M, O), and opening a design by dropping or pasting it. `app.js` hands it what it needs through `initQol({...})`; it builds no geometry. |
| `app/palette.js` | The search palette itself (`createPalette`): the box, fuzzy matching, groups, recent picks, keyboard handling. Knows nothing about Weft. |
| `app/qol.css` | Styles for the palette, the shortcut list and the other `qol.js` parts, on the 2.0 design tokens. Linked from both layouts and copied by the browser build. |
| `app/share.js` | Share codes: `shareDesign` stores a studio design or a panel and returns an 8-character code (shown as XXXX-XXXX); `openShare` fetches one. The service is the Supabase project `edwoyurpgqqqxdamlujg`; two database functions, `share_create` and `share_get`, are the only way in (the table behind them cannot be read, listed or changed from outside), and the key in the file is a publishable key allowed nothing else. A code cannot be changed or deleted from the app. |
| `app/dem.js`, `app/swisstopo.js` | Elevation files and the swisstopo terrain download. |
| `app/index.html`, `app/classic.html` | The 2.0 layout and the older 1.x layout. Each carries its own CSS: style changes usually go in both. Each also carries the desktop app's Content-Security-Policy (in the `desktop` block, which the browser build leaves out). |
| `electron/` | The desktop shell (`main.js`) and the bridge to the page (`preload.js`): file dialogs, slicer hand-off, menus, updates. |
| `scripts/` | `vendor.mjs` copies three.js and fflate into `app/vendor` for offline use; `build-web.mjs` writes the browser build to `web/` (CDN libraries); `set-repo.mjs` points updates at a repository. |
| `test/` | `engine.mjs` and `panel.mjs` (the checks `npm test` runs), `smoke.cjs` (drives the desktop app), `ui-*.cjs` and `gallery.cjs` (browser build checks and screenshots). |

## Run it

```bash
npm ci
npm start            # the desktop app
npm run web          # the browser build, in web/ (serve web/ with any static server, open standalone.html)
```

## Test it

```bash
npm test                         # engine checks (about 20 min) then panel checks (about 5 min)
xvfb-run -a node test/smoke.cjs  # the desktop app end to end (Linux needs xvfb)
```

- Every change that touches geometry gets a check in `test/engine.mjs` or `test/panel.mjs`: build the new
  thing at the sizes and settings that matter, and assert closed meshes (`openEdges`), overhang, fit, or
  whatever the feature promises. Both files list their sections at the top; add yours there too.
- Look at it as well: render screenshots (the `ui-*.cjs` and `gallery.cjs` scripts show how) and check
  the surfaces by eye. Tests catch broken meshes, not ugly ones.

## Release it

Installed copies of Weft Studio update themselves from this repository's GitHub releases.

1. Bump the version: `npm version X.Y.Z --no-git-tag-version`, and set `ENGINE_VERSION` in
   `app/engine.js` to the same number (a test enforces it; it also refreshes cached Collection pictures).
2. Add a `## X.Y.Z` section at the top of `CHANGELOG.md`, in the same style as the others. The release
   notes are taken from it.
3. Run `npm test` (and the smoke test for UI changes).
4. Commit and push to `main`.

`.github/workflows/build.yml` tests every push and builds the Windows installer. On `main`, when the
version has no release yet, it publishes release `vX.Y.Z` with the installer and `latest.yml`, and every
installed app offers the update. A push without a new version only builds. Never force-push `main`.

The browser build (`npm run web`) was published as a web page by hand; it is not part of the release.

## Things learned the hard way

- **Panels mesher:** a tile is a height field `T` on a grid plus clip fields; faces sit at levels and walls
  stand along clip boundaries, traced exactly. Never make a cliff by letting `T` drop between two grid
  points: it comes out jagged. Give the region its own clip field and level instead (moss beds do this:
  `Fm` and the floor level in `buildTile`). Keep surfaces smooth (no sharp creases inside `T`), or the
  grid aliases them; round joins over with `smaxk` / `sramp`.
- **Tile joints:** tiles with shaped joints sample one shared lattice, so neighbours meet exactly.
- **Studio patterns:** sampled on the unrolled surface as fields `F` (openwork) and `D` (relief) in
  `buildSurface`; even sizing (`makeCourses`) changes the count round the piece where it narrows. Avoid
  allocating arrays or closures per sample: it is the hottest loop in the app.
- **Speed:** keep the main thread free. Builds run in workers; Collection thumbnails are drawn only while
  the Collection is open; the shadow maps are redrawn only when something other than the camera changes,
  so call `invalidate()` after changing the scene.
- **Big panels:** huge pieces (up to 8 m) export in parts of whole rows through a streaming zip; keep any
  new export work streaming, one tile at a time.
- **Nothing redraws by itself.** The studio and Panels views draw only when told to: after changing
  anything in a scene (a mesh, a material, a light, the camera from code), call `invalidate()` (each view
  has its own), or the change does not show until something else moves.
- **Old meshes are freed after the next frame.** In the studio, take a piece off the stage with
  `retire()` (in `app.js`), not by disposing it straight away: the new piece takes over its shader
  programs first, so builds do not recompile shaders. Disposing early brings the stall back.
- **`panels` is null until `ensurePanels()`.** Panels (its code, its WebGL view and its worker) loads the
  first time it is opened. In `app.js` check `panels` before using it, or go through
  `ensurePanels().then((p) => …)` when the user asked for something in Panels; in `qol.js` use `pnl()` and
  `act.withPanels`.
- **New outside hosts need the CSP.** Any new host the app talks to (like the share service or swisstopo)
  must be added to the Content-Security-Policy in `app/index.html`, `app/classic.html` AND
  `electron/main.js`, or the desktop app blocks it while the browser build works.
- **The published web page has no `<body>` tag of its own.** `web/index.html` is a fragment: the host
  supplies `<html>`, `<head>` and `<body>`, so attributes written on `<body>` in `app/index.html` never
  reach the published page. Set them from `app.js` (as with `data-view`), and check the published page
  too, not only `standalone.html`: 3.0.0 went out with a blank 3D view there because of this.
