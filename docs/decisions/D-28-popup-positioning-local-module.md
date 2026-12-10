# D-28 Popup positioning: a local module for the menu, select and tooltip

- **Date**: 2026-12-09
- **Decision**: The choices the UI-029 PoC marked for review, accepted as proposed:
  - The DropdownMenu popup (UI-032), the custom Select popup (UI-035.1) and the tooltip (UI-033)
    position with a local module that implements the plan's section 4.3 minimum: flip, shift,
    available-height clamping, and the `--available-height`, `--anchor-width` and
    `--transform-origin` custom properties and the `data-side`/`data-align` attributes the component
    CSS reads. It repositions while the popup is open — on scroll and window resize — and removes
    its listeners on close and destroy, as
    [`docs/controller-lifecycle.md`](../controller-lifecycle.md) requires of open-popup listeners.
    It becomes the crosscut `src/positioning/` when the first of the three controllers lands:
    three controllers share it, and the custom-property contract must not diverge (`[XCUT-1]`).
    Native CSS anchor positioning stays progressive enhancement (D-02) and can replace the module
    per engine later without a contract change, because the module's output is ordinary inline
    coordinates.
  - `@floating-ui/dom` is not adopted as a runtime dependency. The PoC pinned 1.8.0 as a
    devDependency for its harness; the module it would ship measures 6.53 KB gzip against D-26's
    ≤ 1.5 KB per-controller budget, and it would enter the graph of each of the three popup
    controllers separately. The evaluation record
    ([`docs/migration/poc/positioning/floating-ui-dom.md`](poc/positioning/floating-ui-dom.md))
    stays valid for a future adoption attempt.
- **Reason**: The PoC ([`docs/migration/poc/positioning/`](../poc/positioning/README.md)) put both
  candidates on one fixture — the menu, select and tooltip markup shapes of the DOM baselines with
  the built retro theme — and drove them through the same steps. Both passed every compared axis:
  flip, shift, available height, the top layer, scroll and resize repositioning, cleanup (0 writes
  with nothing open; after 30 open/close cycles, no listener accumulation), and a strict CSP without
  `unsafe-inline` or `unsafe-eval`. With behavior tied, the payload decides, and the budgets are the
  guardrail D-04 names: the local module measures 0.61 KB gzip shared once across the three
  controller graphs, `@floating-ui/dom` 6.53 KB gzip per graph. The library's extra coverage — RTL
  logical placements, horizontal placements, clipping and containing-block detection, virtual
  elements, the `arrow`, `size`, `autoPlacement`, `inline` and `hide` middleware — is unused by the
  captured DOM of the three widgets. Rejected: adopting `@floating-ui/dom` (payload against D-26,
  plus the glue the custom properties would need, which the library does not provide); making CSS
  anchor positioning the baseline instead of enhancement (not in the D-02 floor); recording the
  choice per capability (the three widgets share one module and one contract, so a split would
  record the same evidence three times).
- **Decided by**: Mirza Merdovic
- **Revisit when**: A widget needs a placement or collision behavior the module does not implement
  (RTL first); a measured controller graph crosses its D-26 budget; CSS anchor positioning covers
  the D-02 floor in every required engine, which lets the module retire per engine; the local module
  cannot meet an accessibility criterion, which reopens D-04.
- **Issue**: UI-029
