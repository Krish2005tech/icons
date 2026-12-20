# IconVault

A searchable library of **1,060 original SVG assets** (UI icons, app icons, favicons, spot illustrations and abstract marks), with in-browser export to SVG, PNG, ICO, WebP and JPG. Every asset is hand-authored SVG geometry written for this project. It uses no icon packs, icon libraries or downloaded assets.

| Category | Count | Format |
|---|---|---|
| UI icons | 360 | 24×24, 2px round stroke, `currentColor` (recolourable) |
| App icons | 250 | 512×512 rounded square, gradient + white glyph, 5 tile styles × 25 palettes |
| Favicons | 150 | 32×32, bold shapes built to read at 16×16 |
| Illustrations | 200 | 400×300 flat scenes (hero, spot, empty-state, onboarding, doodle) |
| Marks & logos | 100 | 120×120, 10 geometric families |

## Run

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build in dist/ (static, no backend)
npm run preview    # serve the build
```

Asset tooling:

```bash
npm run assets       # regenerate assets/svg/*.svg + assets/manifest.json from scripts/sources/
npm run validate     # check every SVG + the manifest
npm run test:export  # browser tests of colour modes, formats, ICO, favicon pack and UI (needs Chrome or Edge; set CHROME_PATH to override)
node scripts/check-duplicates.js   # advisory perceptual similarity report
```

## Features

- **Search:** instant filter by tag or name. Multiple terms are ANDed (`cloud rain`). Matching tags are suggested as chips (↑/↓/Enter to pick), and Backspace removes the last chip. There are category tabs with live counts and a Popular tags row.
- **Grid:** virtualised, so only about 50 tiles exist in the DOM. Thumbnails lazy-load through an IntersectionObserver, show a shimmer skeleton until decoded, then fade in. Placeholder tiles show while the manifest loads.
- **Detail modal:** large preview on a checkerboard, with clickable tags. Options:
  - Format: SVG / PNG / ICO / WebP / JPG
  - Raster size: 16 to 1024, with an actual-size preview
  - Colour: Original / Black & White (pure 2-level) / Grayscale / Invert / Monochrome with a colour picker
  - Background: transparent / white / black / custom
  - Buttons: **Download**, **Copy SVG code** and **Download favicon pack**
- **Client-side conversion** (`src/convert.js`):
  - Colour modes are SVG filters (`feColorMatrix` / `feComponentTransfer`) wrapped around the artwork. They are baked into SVG exports too.
  - Rasters are drawn with `<canvas>`. JPG is flattened onto white unless a background is chosen.
  - ICO is generated in the browser: PNG-encoded, sizes 16/32/48/256.
  - The favicon pack is a zip built with JSZip: `favicon.ico`, `favicon.svg`, 16/32 PNGs, `apple-touch-icon.png` (180), android-chrome 192/512, `site.webmanifest` and `favicon-snippet.html`.
- **Keyboard:** `/` focuses search, `Esc` closes the modal, `←`/`→` move between assets in the modal.
- **Dark/light theme** toggle, remembered across visits.

## Layout

```
assets/svg/*.svg          generated asset files (served as the Vite public dir)
assets/manifest.json      [{ id, name, category, tags[], file }]
scripts/lib.js            shape shorthand, tag helper, palettes
scripts/sources/*.js      the authored artwork, one module per batch
scripts/build-assets.js   writes svg files + manifest, rejects duplicate names/identical artwork
scripts/validate.js       parse, viewBox, no <image>/<script>/<foreignObject>/external refs, ≤3 KB, 3-5 unique lowercase tags
scripts/test-export.js    headless-browser test suite
src/                      the app (vanilla JS + plain CSS)
```

## Adding assets

1. Pick the matching source module in `scripts/sources/`, or create a new one. Modules load in category order: `ui-*`, `app-*`, `favicon*`, `illustration*`, `mark*`. Each module's default export is an array, or a function returning one, of `{ name, category, tags, svg }`.
2. For a **UI icon**, add a row to a `raw` list in a `ui-*.js` file: `['name', 'concept words', 'shape spec']`. The spec is the shorthand from `scripts/lib.js`, with `;`-separated tokens:
   - `M…` is path data, `c cx cy r` a circle, `r x y w h rx` a rect, `e cx cy rx ry` an ellipse
   - prefix `*` fills the shape; a leading `@transform` wraps the icon in a transform
   - the icon gets the module's group tag plus `ui-icon` and `outline`/`solid`, and is reused as an app icon automatically
3. **Illustrations:** add an object with `def(name, 'concept words', (palette) => '<svg markup centred on 0,0, about ±50>')` and it joins the scene rotation.
4. Run `npm run assets && npm run validate`, then check it in `npm run dev`.

Keep files under 3 KB and give each asset 3 to 5 lowercase tags. No `<image>`, `<text>`, fonts, scripts or external references (the validator enforces all of this).
