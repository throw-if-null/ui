# Evaluation record: @floating-ui/dom

The evaluation record of the plan's section 6.3, applied to the `@floating-ui/dom` candidate of the
UI-029 positioning PoC. The candidate is the wiring `floating-positioning.mjs` in this folder plus
the pinned package; the comparison it takes part in is [`local-positioning.md`](local-positioning.md).
The PoC drives both candidates through the same steps; the results below are its output.

## Candidate

| Field | Value |
|---|---|
| Package / version | `@floating-ui/dom` **1.8.0** (published 2026-07-11), pinned exact in this PR's `package.json` as a **devDependency** — the PoC dependency only; whether it becomes a runtime dependency is the maintainer's decision (D-04). |
| Official docs / source | Docs: [floating-ui.com](https://floating-ui.com/docs/computeposition) ([computePosition](https://floating-ui.com/docs/computeposition), [autoUpdate](https://floating-ui.com/docs/autoupdate)). Source: [github.com/floating-ui/floating-ui](https://github.com/floating-ui/floating-ui), `packages/dom`; the installed 1.8.0 tarball is the source this record describes. |
| License / redistribution | MIT. A runtime adoption means shipping the MIT copyright and permission notice with the package's distribution (the build already emits license files for fonts; the dependency's notice joins them). Vendoring is not required — the package installs from the registry. |
| Release / maintenance history | First published 2021-12-01; 1.0.0 in 2022-07; 1.6.0 in 2024-01; 1.7.0 in 2025-05; 1.7.3 in 2025-07; 1.8.0 in 2026-07. Roughly one to two releases a year recently — maintained, not fast-moving. The monorepo also maintains the React, Vue and React Native packages; the DOM package is the framework-free one. |
| Transitive graph / vulnerabilities | `@floating-ui/dom` 1.8.0 → `@floating-ui/core` 1.8.0 → `@floating-ui/utils` 0.2.12; no deeper dependencies. `npm audit` reports 0 vulnerabilities for the full tree and for the production-only tree. The packages are already in the tree today, transitively: `@base-ui/react` depends on `@floating-ui/react-dom` and `@floating-ui/utils`, so the legacy React bundle already ships this code's siblings. |
| Accessibility evidence | Floating UI positions floating elements and does not implement any WAI-ARIA APG interaction: no menu, listbox or tooltip semantics, no keyboard handling, no focus management (the focus manager is part of the React package, not `@floating-ui/dom`). The PoC therefore used real popover markup with the APG roles of the DOM baselines and asserted nothing about behavior the library does not provide. Keyboard, selection and focus behavior stay with the controllers regardless of the positioning backend; adopting the library would not have moved any accessibility work. |
| SSR / import safety | Importing is safe in a non-DOM runtime: `node --input-type=module -e "await import('@floating-ui/dom')"` succeeds — the packages check for `window`/nodes inside functions, and no module runs DOM code at import. `computePosition()` and `autoUpdate()` must only be called with rendered elements in a browser; a controller calls them only while its popup is open. |
| CSP / network assumptions | No network request, no eval, no inline script; the coordinates are applied through the CSSOM (`element.style`), which `style-src` does not block. The PoC served the fixture under `script-src 'self' 'sha256-…'` without `unsafe-inline` or `unsafe-eval`; the candidate passed every axis with no violation. |
| DOM ownership / cleanup | The library creates no node and mutates no attribute. `autoUpdate()` returns the cleanup that removes its scroll/resize listeners, `ResizeObserver`s and, with the defaults, its `IntersectionObserver`; the docs require calling it only while the floating element is open and calling `cleanup()` when it closes or unmounts. The PoC wiring calls `autoUpdate()` on open and `destroy()` (the returned cleanup) on close — the open-popup listener pattern of [controller-lifecycle.md](../../../controller-lifecycle.md). The `size`, `layoutShift` and `animationFrame` defaults add an `IntersectionObserver` and `ResizeObserver`s per open popup. |
| Native / fallback behavior | Without JavaScript the popover opens at the user-agent default position, as with the local candidate; the library needs the floating element measurable, so the controller shows it first. CSS anchor positioning is the native path for the same behavior and stays progressive enhancement (D-02). |
| Independent import / tree-shaking | Middleware import individually and unused middleware tree-shake: the PoC bundle keeps `offset`, `flip`, `shift`, `limitShift`, `computePosition` and `autoUpdate` and drops `inline`, `arrow`, `size`, `autoPlacement` and `hide` (the three package sources total 74.5 KB raw; the bundle is 16.4 KB raw). |
| Measured size | `vite build` (the package minifier) of `floating-positioning.mjs` importing `@floating-ui/dom`: **16.44 KB raw, 6.53 KB gzip** (`measure-size.mjs`, `gzip -9` via zlib level 9, the way `scripts/measure.mjs` measures), one chunk with the library's three packages inlined. Against D-26: 4.4x the ≤ 1.5 KB per-controller module-graph budget, and it would enter the graph of each of the three popup controllers separately. |

## PoC results

Command (`npm run build` first; browser runs serialized on a shared machine):

```sh
flock -w 1800 /tmp/opencode/ui-batch.lock -- node docs/migration/poc/positioning/run-poc.mjs
node docs/migration/poc/positioning/measure-size.mjs
```

Chromium (Playwright), viewport 1024x768, fixture `poc.html` (retro theme, built `dist/styles.css`),
served under the CSP header the driver prints. Every axis passed:

| Axis | Measured (@floating-ui/dom 1.8.0) |
|---|---|
| Top layer | Popup is `:popover-open` in the top layer and sits 6.0 px under the trigger, aligned to the trigger's left edge (46.0 = 40.0 + 6) — `strategy: 'fixed'` coordinates are correct for a top-layer element. |
| Flip | `flip()` middleware: the popup flipped above the trigger pinned at the viewport bottom (`data-side="top"` from the final placement), bottom 718.0 px, `--available-height` 710 px measured in the glue. |
| Shift | `shift({ limiter: limitShift(), padding: 8 })`: popup right 1012.0 px of 1024, inside the padding; popup width 240.0 px ≥ anchor width (`--anchor-width` measured in the glue; the library provides no anchor-width variable). |
| Tooltip | Bottom-centered under the trigger: top 590.0 = trigger bottom 584.0 + 6, center offset 0.0 px. |
| Available height | The library provides no available height; the glue measures the anchor and writes `--available-height` (666 px), and the CSS `max-height` clamps the 30-item menu to 666.0 px with its 878 px content scrolling. |
| Scroll | `autoUpdate` with `ancestorScroll` (default): the popup followed the trigger 60.0 px on a 60.0 px scroll. |
| Resize | `autoUpdate` with `ancestorResize`/`elementResize` (defaults): the popup repositioned into a 700x500 viewport, inside the padding. |
| Cleanup | Nothing open: 0 writes on scroll and resize after `destroy()`; after 30 open/close cycles, 2 writes per scroll event — no listener accumulation (a leaked listener would produce about 30). |
| CSP | No console error, page error or failed request under the strict header. |

## Comparison with the local module

See [`local-positioning.md`](local-positioning.md) for the other record. On every PoC axis the two
candidates produce the same placement on the same fixture. The library's advantages are coverage and
upstream maintenance: RTL logical placements, horizontal placements, containing-block and clipping
detection, virtual elements, and the `arrow`, `size`, `autoPlacement`, `inline` and `hide`
middleware — none of which the captured DOM of the three widgets uses. Its costs are payload
(6.53 KB gzip against 0.61, 4.4x the per-controller budget, per controller graph), an asynchronous
update loop (1–2 writes per scroll batch against the module's synchronous 1), and three packages in
the runtime graph instead of one owned module. The PoC wiring needed glue the module does not need:
the library provides no `--available-height`, `--anchor-width` or `--transform-origin`, so the wiring
re-measures the anchor and derives them (~10 lines), and it must translate the final placement into
the `data-side`/`data-align` attributes the CSS reads.
