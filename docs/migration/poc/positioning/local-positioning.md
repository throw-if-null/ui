# Evaluation record: local positioning module

The evaluation record of the plan's section 6.3, applied to the local candidate of the UI-029
positioning PoC. The candidate is `local-positioning.mjs` in this folder, a module written for the
PoC; the comparison it takes part in is [`floating-ui-dom.md`](floating-ui-dom.md). The PoC drives
both candidates through the same steps; the results below are its output.

## Candidate

| Field | Value |
|---|---|
| Package / version | None: a local module, written for this PoC. This record evaluates the file `local-positioning.mjs` of this folder (revision of this PR), not a published package. |
| Official docs / source | The module itself. The contract it implements is the one the component CSS reads: `--available-height`, `--anchor-width`, `--transform-origin` and `data-side`/`data-align`, as [component-inventory.md](../../component-inventory.md) section 3 lists for the menu, select and tooltip positioners. |
| License / redistribution | The repository's own (`UNLICENSED`). No third-party code, so no notice obligation. |
| Release / maintenance history | No history. The module is maintained where the controllers are (this repository), by the same reviews and tests. |
| Transitive graph / vulnerabilities | None: no import beyond the standard DOM APIs. `npm audit` reports 0 vulnerabilities for the tree it adds nothing to. |
| Accessibility evidence | Positioning is presentation, not interaction: the module touches only `style` and `data-side`/`data-align` on the popup, and no role, ARIA attribute or focus target. The PoC opened each popup as a real popover with the APG roles of the DOM baselines (`menu`, `listbox`, `tooltip`); keyboard and focus behavior stay with the controllers (UI-032, UI-033, UI-035) exactly as they would with any positioning backend. No accessibility claim rests on this module. |
| SSR / import safety | Importing the module reads no DOM, adds no listener and sets no global; verified with `node --input-type=module -e "await import('./docs/migration/poc/positioning/local-positioning.mjs')"`. The listeners attach when `positionPopup()` is called, which the controllers do only while the popup is open. |
| CSP / network assumptions | No network request, no eval, no inline script. Every write goes through the CSSOM (`element.style`), which `style-src` does not block. The PoC served the fixture under `script-src 'self' 'sha256-…'` without `unsafe-inline` or `unsafe-eval`; the candidate passed every axis with no violation. |
| DOM ownership / cleanup | The module creates no node and adds no attribute beyond `data-side`/`data-align` on the popup it is given. It owns two listeners — `scroll` on `document` (capture, passive) and `resize` on `window` — held by one `AbortController`, added on call and removed by `destroy()`, the pattern of [controller-lifecycle.md](../../../controller-lifecycle.md) for open-popup listeners. The last coordinates stay on the element after `destroy()`. |
| Native / fallback behavior | Without JavaScript the popover opens at the user-agent default position; the module needs the popup open and visible to measure it. CSS anchor positioning is the native path for the same behavior in the engines that ship it; it stays progressive enhancement (D-02) and can replace the module per engine later without a contract change, because the module's output is ordinary inline coordinates. |
| Independent import / tree-shaking | One file, no imports: a controller imports it alone. |
| Measured size | `vite build` (the package minifier) of the module: **1.22 KB raw, 0.61 KB gzip** (`measure-size.mjs`, `gzip -9` via zlib level 9, the way `scripts/measure.mjs` measures). One module shared by the menu, select and tooltip graphs. |

## Known limitations

The module implements the minimum the three widgets need, and states what it does not:

- Placements are the six vertical ones (`bottom`, `bottom-start`, `bottom-end`, `top`, `top-start`,
  `top-end`). No horizontal placement.
- `start` and `end` are physical (left and right). RTL writing directions are not handled; the
  design system does not document RTL support today.
- Collision detection is against the viewport only (`window.innerWidth/innerHeight` with an 8 px
  padding). Clipped or transformed containing blocks are not detected; the three popups are
  top-layer popovers, whose containing block is the viewport.
- No subpixel rounding; coordinates are written as measured.
- No `arrow` or cross-axis middleware equivalent.

Each limitation is a PoC-scoped statement: a controller adopting the module must confirm its
placement set fits (UI-032, UI-033, UI-035 use only vertical placements per the DOM baselines).

## PoC results

Command (`npm run build` first; browser runs serialized on a shared machine):

```sh
flock -w 1800 /tmp/opencode/ui-batch.lock -- node docs/migration/poc/positioning/run-poc.mjs
node docs/migration/poc/positioning/measure-size.mjs
```

Chromium (Playwright), viewport 1024x768, fixture `poc.html` (retro theme, built `dist/styles.css`),
served under the CSP header the driver prints. Every axis passed:

| Axis | Measured (local) |
|---|---|
| Top layer | Popup is `:popover-open` in the top layer and sits 6.0 px under the trigger, aligned to the trigger's left edge (46.0 = 40.0 + 6). |
| Flip | Trigger pinned at the viewport bottom: the popup flipped above it (`data-side="top"`), bottom 718.0 px, `--available-height` 710 px. |
| Shift | Select popup pinned at the right edge: popup right 1012.0 px of 1024, kept inside the 8 px padding; popup width 240.0 px ≥ anchor width (`--anchor-width`, read by `min-width: var(--anchor-width)`). |
| Tooltip | Bottom-centered under the trigger: top 590.0 = trigger bottom 584.0 + 6, center offset 0.0 px. |
| Available height | 30-item menu clamped to 666.0 px = `--available-height` (the CSS `max-height`), content 878 px scrollable inside. |
| Scroll | Popup followed the trigger 60.0 px on a 60.0 px scroll of an ancestor container. |
| Resize | Repositioned into a 700x500 viewport, inside the padding. |
| Cleanup | Nothing open: 0 writes on scroll and resize after close; after 30 open/close cycles, 1 write per scroll event — no listener accumulation. |
| CSP | No console error, page error or failed request under the strict header. |

## Comparison with @floating-ui/dom

See [`floating-ui-dom.md`](floating-ui-dom.md) for the other record. On every PoC axis the two
candidates produce the same placement on the same fixture; the differences are payload, update
plumbing and coverage:

- **Payload**: 0.61 KB gzip against 6.53 KB. The module is a seventh of the library for the
  behavior the three widgets need, and it is shared once across their three controller graphs
  instead of entering each graph separately at 6.53 KB.
- **Update plumbing**: both reposition on scroll and resize and clean up on close; the module
  repositions synchronously on the event (1 write per scroll event), Floating UI's `autoUpdate`
  applies asynchronously (1–2 writes per scroll event batch in the PoC). Not user-visible.
- **Coverage**: Floating UI brings edge cases the module does not implement — RTL logical
  placements, horizontal placements, containing-block and clipping detection, virtual elements,
  `arrow`, `size`, `autoPlacement`, `inline`, `hide` middleware. The DOM baselines of the three
  widgets use none of them: every captured positioner is `data-side="bottom"` with `start` or
  `center` alignment, and the tooltip has no arrow.
- **Maintenance**: the module is ~90 lines owned here, exercised by the PoC and later by the
  controllers' own tests; Floating UI is maintained upstream (see the other record) and was
  already in the dependency tree through Base UI.
