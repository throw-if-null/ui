# D-30 The controller lifecycle crosscut

- **Date**: 2026-12-10
- **Decision**: The third controller repeats the skeleton and the Extraction Test (`[DUP-4]`,
  `[XCUT-1]`) passes for it, so D-27's deferral ends:
  - The lifecycle parts every controller shares become the crosscut
    `src/controller-lifecycle/controller-lifecycle.ts`. `createControllerLifecycle(root, component,
    onDestroy?)` holds the `Symbol.for('@throw-if-null/ui:<component>')` mark, the already-enhanced
    `invalid-state` check, the `AbortController` listener group, the idempotent `destroy()` that
    runs the cleanup, aborts the listeners and removes the mark, and the post-destroy guard that
    raises `invalid-state` `<component>/destroyed` — the contract
    [`docs/controller-lifecycle.md`](../controller-lifecycle.md) states for every controller.
  - `createToggle`, `createDialog` and `createToggleGroup` call it after their own element, markup
    and option checks and before they add listeners or write state, so a call that raises leaves
    the element as it was. The per-controller parts stay in the controller modules: the element and
    markup checks, the options, the behavior, the events and the attributes a controller owns.
  - The error messages the crosscut raises are generated ("This element already has a …
    controller.", "This … controller is destroyed."), which `src/ui-error/ui-error.ts` allows:
    `message` is a non-empty explanation whose wording can change in any release.
- **Reason**: D-27 already accepted `[XCUT-1]`'s second condition — the skeleton is public contract
  (D-08, D-20, D-21, `docs/controller-lifecycle.md`) that controllers must not diverge on — and
  deferred only on the thinness of a two-controller sample. ToggleGroup is the third of the eight
  controllers D-10's interactive set names, and it is the second handle shape D-20 named as the
  risk. The shape differs — the group controller owns several elements' state and a value, not one
  element's — and the skeleton holds it unchanged, which is the evidence the revisit condition
  asked for. `[DUP-3]` is met: the crosscut is named infrastructure that enforces the invariant.
  The payload cost is measured and affordable: `controller-lifecycle.js` measures 0.43 KB gzip and
  joins every controller's graph; the Toggle graph grows from 0.9 KB to 1.2 KB, the Dialog graph
  from 1.0 KB to 1.3 KB, and the ToggleGroup graph measures 1.8 KB — above D-26's ≤ 1.5 KB
  per-controller budget, which stays as recorded for the maintainer to revise or to ask for a
  slimmer controller. Rejected: deferring again, which would copy the skeleton into ToggleGroup
  and test the third copy against the same contract separately; extracting more than the skeleton,
  whose per-controller parts (behavior, events, owned attributes) vary by design. D-28 applies the
  same rule and reached the same threshold: its positioning module becomes the `src/positioning/`
  crosscut when the first of its three controllers lands.
- **Decided by**: Mirza Merdovic
- **Revisit when**: A fourth controller needs a lifecycle part the crosscut does not hold, or a
  controller cannot be built on it; D-26 revises or confirms the per-controller budget that the
  ToggleGroup graph crosses.
- **Issue**: UI-037
