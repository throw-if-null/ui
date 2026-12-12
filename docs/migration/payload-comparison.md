# Payload comparison: native design system vs. framework-free peers

## Methodology

Minified builds, `gzip -9` (the `gzipSize` helper from `scripts/measure.mjs`, zlib level 9, no new
dependency). A row reports the bytes a consumer's network carries for the scenario: for this system
the built `dist/` files (stylesheet, controller graphs, fonts); for each peer the files its published
dist ships for the same component mix, with shared modules counted once. Peer versions are pinned to
the versions below; their dists were downloaded as npm tarballs into `/tmp/opencode/payload-comparison/`
and never installed into this repository. Sizes are in KB (1024 bytes). Feature parity is not exact:
Shoelace ships roughly 50 components against this system's 22 families, and a consumer who needs
fewer components downloads less from every library; tree-shaking and per-component loading also differ
between libraries. Where a peer's published dist cannot serve a scenario, the row says so instead of
inventing a number. This system's fonts (18 woff2 files, 244.2 KB all / 78.2 KB Latin) are part of
its row because a page that uses the stylesheet downloads them; no peer ships a comparable font
payload.

## Scenario 1: CSS-only page

| System | Version | raw | gzip | Notes |
|---|---|---|---|---|
| This system | 0.7.7 | 35.6 KB | 5.7 KB | `dist/styles.css` (tokens, both themes, all components) |
| Shoelace | 2.20.1 | 19.1 KB | 4.1 KB | `themes/light.css`; component styles ship in JS, so a CSS-only page renders unstyled components |
| Spectrum Web Components | 1.12.6 | 0.7 KB | 0.5 KB | `styles/theme-light.css`; component styles ship in JS |
| Material Web | 2.5.0 | — | — | no global stylesheet; tokens and component styles ship with components |
| Pico CSS | 2.1.1 | 81.4 KB | 11.4 KB | `css/pico.min.css`; the entire design system is this stylesheet |
| Legacy (React + ReactDOM + Base UI) | 19.3.1 / 1.9.0 | 0 KB | 0 KB | Base UI is headless; no design-system CSS |

Fonts for this system on such a page: 78.2 KB raw / 78.3 KB gzip (4 Latin woff2 files) of the
244.2 KB total.

## Scenario 2: common interactive mix (button, input, label, select, dialog, toggle)

| System | Version | raw | gzip | Notes |
|---|---|---|---|---|
| This system | 0.7.7 | 39.3 KB | 7.6 KB | stylesheet plus the dialog and toggle controllers; button, input, label and select are CSS-only. Fonts 78.2 KB |
| Shoelace | 2.20.1 | 210.1 KB | 53.8 KB | button + input + select + dialog + switch graphs plus `light.css`; no label component (native `<label>`) |
| Spectrum Web Components | 1.12.6 | 710.6 KB | 188.3 KB | button + textfield + field-label + picker + dialog + switch graphs plus theme CSS |
| Material Web | 2.5.0 | 464.4 KB | 129.0 KB | filled button + outlined text field + outlined select + dialog + switch graphs; no label component |
| Pico CSS | 2.1.1 | 81.4 KB | 11.4 KB | CSS-only library; no JS, same stylesheet as scenario 1 |
| Legacy (React + ReactDOM + Base UI) | 19.3.1 / 1.9.0 | 2780.5 KB | 612.4 KB | React + ReactDOM + Base UI button, input, select, dialog, toggle graphs |

## Scenario 3: full library

| System | Version | raw | gzip | Notes |
|---|---|---|---|---|
| This system | 0.7.7 | 55.4 KB | 13.5 KB | stylesheet plus all five controllers (toggle, dialog, toggle-group, toast, dropdown-menu) |
| Shoelace | 2.20.1 | 597.1 KB | 166.5 KB | `shoelace.js` full bundle plus `light.css` |
| Spectrum Web Components | 1.12.6 | 1712.9 KB | 453.3 KB | `@spectrum-web-components/bundle` entry plus theme CSS |
| Material Web | 2.5.0 | 883.3 KB | 242.0 KB | `@material/web/all.js` |
| Pico CSS | 2.1.1 | 81.4 KB | 11.4 KB | same stylesheet |
| Legacy (React + ReactDOM + Base UI) | 19.3.1 / 1.9.0 | 2608.6 KB | 835.7 KB | `@base-ui/react` entire package (includes React and ReactDOM) |

This system's fonts for a full retro page: 244.2 KB raw / 244.5 KB gzip (18 woff2 files).

## Findings

Heavy, light, or in line, by scenario:

- CSS-only: in line. This system's 5.7 KB gzip sits between Shoelace's 4.1 KB theme CSS and Pico's 11.4 KB,
  and carries the styles for all 22 component families. The figure excludes fonts (78.2 KB Latin).
- Common interactive mix: light on code, heavy on fonts. The code payload is 7.6 KB gzip against 53.8 KB
  (Shoelace), 129.0 KB (Material Web), 188.3 KB (Spectrum) and 612.4 KB (the legacy stack). Including
  the 78.3 KB Latin font payload gives 85.9 KB gzip, which is above Shoelace's 53.8 KB but below
  Material Web's and far below the legacy stack's.
- Full library: light. 13.5 KB gzip of code against 166.5 KB (Shoelace), 242.0 KB (Material Web),
  453.3 KB (Spectrum) and 835.7 KB (the legacy stack). Including all 18 fonts gives 258.0 KB gzip.

The honest caveat is the fonts, not the components. The component CSS and controllers are small and stay
inside the D-26 and D-31 budgets (stylesheet 5.7 KB gzip against a 6 KB ceiling; the five controllers
combined 7.8 KB gzip against a 10 KB ceiling; the largest single controller graph 3.1 KB gzip against
a 3.0 KB tier, already recorded as a crossing). What a consumer actually transfers for a themed page
is dominated by the 78.2 KB Latin / 244.2 KB all font payload, which no peer ships because peers rely
on system or icon fonts. A consumer who subsets the fonts, or who uses a system font, gets the light
code payload; a consumer who ships all 18 woff2 files pays for that. Where the comparison favors a
peer, it is on CSS-only transfer (Shoelace's 4.1 KB theme CSS) and on the fact that Pico ships a
single 11.4 KB stylesheet with no JavaScript at all, which this system cannot beat for a page that
needs no interactivity.

## Reproduce

This system (after `npm ci`):

```
npm run build
npm run measure
```

Peers (run from a scratch directory, never from this repository):

```
mkdir -p /tmp/opencode/payload-comparison && cd /tmp/opencode/payload-comparison
npm pack @shoelace-style/shoelace@2.20.1 @material/web@2.5.0 @picocss/pico@2.1.1 \
  @spectrum-web-components/bundle@1.12.6 @spectrum-web-components/styles@1.12.6 \
  --pack-destination .
# extract each tarball, then measure the named files with gzip -9, for example:
gzip -9 -c shoelace/package/dist/themes/light.css | wc -c
```

Controller and bundle graphs were walked with a Node script that resolves both relative (`./foo.js`)
and bare (`@scope/pkg/subpath`) specifiers through `createRequire`, sums each resolved file's size and
its `gzip -9` size, and deduplicates shared modules across the graphs of one scenario. The script is
not part of this repository. Peer versions are the ones named in every table row above.