# D-26 Payload budgets from the vertical slice

- **Date**: 2026-12-07
- **Decision**: The choices PR #113 marked for review, accepted as proposed:
  - The stylesheet budget stays ≤ 6 KB gzip: `dist/styles.css` measures 5.2 KB (32.7 KB raw).
  - A controller's selective module graph is budgeted at ≤ 1.5 KB gzip. The Toggle graph
    (`toggle.js`, `ui-error.js`) measures 0.9 KB (1.7 KB raw); the Dialog graph 1.0 KB (2.0 KB raw).
  - The graphs of the implemented controllers combined, with their shared modules counted once,
    are budgeted at ≤ 2.5 KB gzip. The slice measures 1.7 KB (3.5 KB raw).
  - D-10's ≤ 10 KB budget for the common interactive set stays provisional: the slice implements
    only Toggle and Dialog of the seven components D-10 names. It is confirmed or revised when
    the last of ToggleGroup, Toolbar, Tooltip, DropdownMenu and Toast is migrated.
  - A CSS-only page keeps its 0 KB budget. The absence of design-system JS is structural, and the
    css-only page of `src/consumer/` is its evidence; `npm run measure` measures built payloads,
    not the absence of a request.
  - The regression warning stays as D-10 set it: above 5 % and 0.5 KB in the same scenario.
  - Fonts stay reported, not budgeted. `npm run measure` reports 244.2 KB of shipped woff2 in
    18 files, of which a Latin retro page downloads 78.2 KB in 4 files.
  - The measurement command is `npm run measure` (`scripts/measure.mjs`), after `npm run build`.
    It is a local command; whether a size gate enters CI is UI-050's decision.
- **Reason**: The numbers are the first measurements of the built package's native payload, taken
  by the command this decision logs, so the budgets are grounded like D-10 wanted and the
  provisional values of D-10 are replaced where the slice can measure. The stylesheet keeps
  D-10's ceiling: 0.1 KB above the 0.7.0 measurement is theme and component CSS added since, and
  6 KB still warns before the stylesheet doubles. A controller budget of 1.5 KB leaves the
  measured ≈1 KB room for the shared lifecycle module D-27 may extract and for a controller's
  legitimate growth, while the 5 % and 0.5 KB warning rule catches a regression long before the
  ceiling. The combined budget catches a shared module growing on both graphs at once. The
  common-interactive-set ceiling stays provisional rather than being revised from a
  two-component sample. Rejected: revising the 10 KB ceiling now, from estimates of components
  that do not exist; per-controller budgets without a combined one, which would let a shared
  module grow twice unnoticed.
- **Decided by**: Mirza Merdovic
- **Revisit when**: the last component of the common interactive set is migrated; a measured
  scenario crosses its budget on `main`; UI-050 decides whether CI runs a size gate.
- **Issue**: #41
