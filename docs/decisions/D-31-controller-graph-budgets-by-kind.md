# D-31 Controller graph budgets by kind

- **Date**: 2026-12-12
- **Decision**: The per-controller payload budget of D-26 splits by controller kind, and every
  controller's graph is measured as it lands:
  - A **simple controller** — one element's state, no DOM construction — stays within
    **1.5 KB gzip** (Toggle measures 1.2, Dialog 1.3, both including the shared
    `controller-lifecycle.js`).
  - A **composite or popup controller** — one that owns several elements' state, builds DOM, or
    carries a shared crosscut module in its graph — stays within **3.0 KB gzip**
    (ToggleGroup measures 1.8, the Toast manager 2.36, DropdownMenu 2.8 including the shared
    `positioning.js`).
  - **Growth is tracked per controller**: `scripts/measure.mjs` holds a row for every controller
    graph, added by the pull request that lands the controller; a controller PR reports its
    measured size against these tiers in its description. A controller without its row is a gap
    in the PR, not a follow-up.
  - **The final sizes are known, not discovered**: the combined common-interactive set — every
    module counted once — stays under D-10's provisional **10 KB gzip** ceiling (measured 8.0 KB
    on main with all five controllers, 2026-12-12), and the release candidate (UI-054) records the
    measured set. At cutover the payload is a table of recorded numbers, not a surprise.
- **Reason**: Three controllers crossed D-26's ≤ 1.5 KB per-controller budget in one wave —
  ToggleGroup at 1.8, Toast at 2.36, DropdownMenu at 2.8 — each flagged per the recorded revisit
  conditions (D-26's, and D-28's for the menu) rather than trimmed to fit. The crossings share one
  cause: the budget priced the slice's simple controllers, not the composite and popup kinds the
  M3 migration adds, whose graphs legitimately carry multi-element state, DOM construction,
  validation with several error codes, and the shared positioning module. The combined set — the
  number that reaches a consumer — measures 8.0 KB gzip of the provisional 10 KB ceiling on main
  with all five controllers, so the ceiling that matters still holds. Rejected: trimming criteria-mandated behavior to force the
  old number (a parity regression for a budget's sake), and per-controller one-off budgets (three
  kinds cover every controller the plan names; a controller a tier cannot fit is a revisit, not a
  new budget).
- **Decided by**: Mirza Merdovic
- **Revisit when**: A controller graph crosses its tier (the same escalation duty: report, do not
  trim silently); the combined set crosses 10 KB; a controller kind appears whose graph no tier
  fits — that is a new budget decision, not a stretch of these.
- **Issue**: UI-037, UI-039.1, UI-032.1 (the measured evidence); refines D-26.
