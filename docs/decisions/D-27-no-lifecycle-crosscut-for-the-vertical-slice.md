# D-27 No lifecycle crosscut for the vertical slice

- **Date**: 2026-12-07
- **Decision**: The choices PR #113 marked for review, accepted as proposed:
  - `createToggle` and `createDialog` keep their own mark, already-enhanced check, listener
    group and `destroy()`. The vertical slice extracts no lifecycle crosscut.
  - A crosscut named `controller-lifecycle` is extracted when a third controller repeats the
    skeleton and the Extraction Test (`[DUP-4]`) passes for it. The next controller is
    ToggleGroup (UI-037), so that migration applies the test and proposes the extraction as its
    own decision if it passes. Until then `[DUP-2]` keeps the copies.
  - The skeleton the decision watches for: the `Symbol.for` mark, the `already-enhanced`
    `invalid-state` check, the `AbortController` listener group, the idempotent `destroy()` that
    removes the mark, and the post-destroy guard that raises `invalid-state` — the contract
    `docs/controller-lifecycle.md` states for every controller.
- **Reason**: The Extraction Test has two live branches here. The skeleton enforces an invariant
  that must not diverge: idempotent destroy, no duplicate controllers and the post-destroy
  behavior are public contract (D-08, D-20, D-21, `docs/controller-lifecycle.md`), so two
  controllers that drift apart break the documented contract, which is `[XCUT-1]`'s second
  condition. But `[XCUT-1]` also asks whether the code is genuinely cross-cutting, and two
  controllers are a thin sample of the eight controllers D-10's interactive set names. D-20
  already names ToggleGroup as a controller whose handle shape may differ from Toggle's, so a
  crosscut extracted now risks an abstraction shaped by a two-instance sample; reshaping a
  crosscut that later controllers must fit costs more than reshaping a private copy. The copies
  are small (about ten lines each) and each controller's tests cover its own copy. The payload
  cost of extraction is measured and affordable: a shared module the size of `ui-error.js`
  (0.18 KB gzip) would join every controller's graph, far inside D-26's 1.5 KB per-controller
  budget. Rejected: extracting now, before a third controller shows whether the handle shapes
  vary; never extracting, which would copy the skeleton into every coming controller and test
  each copy against the same contract separately.
- **Decided by**: Mirza Merdovic
- **Revisit when**: ToggleGroup (UI-037) or any other controller repeats the skeleton; a second
  handle shape appears that a shared skeleton cannot hold.
- **Issue**: #41
