# Athar Mobile — Art Direction

The visual system for the phone app, in the same "Living Memory Archive"
language as the web register. This is a working contract: new screens and assets
are judged against it, not against taste alone.

## 1. Concept

A public memory institution that happens to be an app. Paper and charcoal
first; flag red carries action; ember is the archival accent, never
decoration. The memorable element is the **arch and flame**: one architectural
curve from Tunisian memory, one living light.

## 2. Axes

| Axis | Decision |
| --- | --- |
| Shape | Architectural curves (horseshoe arch) against one organic form (the flame), joined by straight verticals. Corners are soft (6–18), never pill-shaped except chips and badges. |
| Silhouette | The arch must read at 24px. The flame must read at 16px. Nothing essential depends on fine detail. |
| Value | Three bands: paper ground, mid olive structure, dark ink text. The flame is the only warm value. |
| Colour | Paper `#f2eee4`; panel `#fbf8f1`; ink `#252822`; brand red `#c8102e` (action, exact in both palettes); ember `#b58a61` (accent); brick `#a2473e` (corrections only). Dark mode: warm charcoal grounds with the same exact red. The flag graphic itself keeps the official `#e70013`. |
| Edge | Uniform vector line, 1–2.4px. No bevels, no texture noise. One exception: red-filled components (primary buttons, red medallions) carry a single soft warm shadow (`shadows.red` token). |
| Material | Flat paper and matte brass. The flame is the only luminous surface. |
| Light | A single warm source at the flame; everything else is unlit and flat. |
| Detail | Concentrated at the flame and the base of the vigil; the arch stays plain. |
| Camera | Orthographic, front-facing illustration. Maps are maps; icons are icons. |
| Motion | Restrained: 1.7s ease-in-out on the flame and halo only. Stopped under reduced motion. |

## 3. Typography

Arabic-first system type. No decorative face for long text.

| Variant | Size / line | Use |
| --- | --- | --- |
| display | 38 / 54 | identity, rare |
| h1 | 31 / 46 | page statements |
| h2 | 26 / 40 | record names |
| h3 | 22 / 34 | section titles |
| title | 18 / 30 | rows, card titles — Readex Pro (reading face); Kufi is reserved for display sizes ≥22px |
| body | 17 / 30 | reading text |
| bodySm | 14 / 23 | secondary text |
| label | 13 / 20 | form and metadata labels |
| caption | 12 / 19 | notes |
| mono | 13 / 21 | ids, hashes, URLs (always LTR) |

No negative letter-spacing: it breaks Arabic joins. Text alignment follows the
selected language, not the device.

## 4. Iconography

- One family: outlined Ionicons, single weight.
- Icons never carry meaning alone: the tab bar and every action button have a
  visible text label; icon-only controls require an accessible name.
- Directional arrows flip with the language. Maps, photographs and logos never
  do.
- The Map destination uses a map icon; the candle uses a flame; testimony uses a
  speech bubble.

## 5. Illustration

`components/candle/CandleArt.tsx` is code-drawn SVG:

- a horseshoe arch in double line, a candle standing on a brass dish with a
  ceramic diamond band, circled by a jasmine-and-olive wreath;
- 29 ember beads above the arch: one for each day of the revolution,
  17 December 2010 → 14 January 2011;
- the flame exists only after the visitor lights it: layered outer/mid/core
  flame shapes, independent flicker and sway, a breathing radial halo and
  rising embers;
- no stock photography, no generated faces, no invented documentary imagery.

Symbols are factual and non-partisan: the arch is Tunisian architecture, the
jasmine is the national flower, the olive stands for rootedness and peace, and
the 29 beads mark the documented duration of the revolution.

The memory map (`components/map/TunisiaMap.tsx`) follows the same system: the
country outline comes from the web register's public geographic data, martyr
lights sit at their real recorded coordinates, nearby lights are grouped into
counted circles, and each memorial is an ember diamond. The land is drawn as a
cut-paper relief (side shadow, rim light, soft gradient face) rather than a
perspective distortion, because the geography must stay true. City names use a
two-tier cartographic label layer: best-recorded governorates larger and
heavier, all others quieter, each placed with collision avoidance and a leader
line when it sits far from its point.

## 6. Identity assets

- `components/identity/ArchMark.tsx` is the in-app mark (arch + flame).
- `assets/icon.png`, `android-icon-*.png`, `splash-icon.png` and `favicon.png`
  are rasterised from the same geometry.
- Provenance: authored in this repository as vector code; no third-party image,
  no licence to clear. The launcher icon contains no text, so it is
  language-neutral.

## 7. Do / Don't

Do: one clear action per moment; labels beside icons; paper surfaces; olive for
action; ember for memory; red only for corrections or demonstration notices;
44–50px touch targets; content that reflows at 320px with 200% text.

Don't: dark "hero" blocks behind text; gold gradients; glassmorphism; particle
or confetti effects; flags as language selectors; icons without labels; stock
or generated imagery of people; translating historical testimony.
