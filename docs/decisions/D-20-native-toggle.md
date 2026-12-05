# D-20 Native Toggle

- **Date**: 2026-12-05
- **Decision**: The choices PR #101 marked for review, accepted as proposed, with the module named in review:
  - The change event is `ui:toggle-change`, with `detail: { pressed }`, the state after the change. The naming rule
    for later `ui:` events is UI-057 (#103).
  - The handle has a read-only `pressed` and a `setPressed(pressed)` method, which dispatches no event. After
    `destroy()`, every method and property of the handle raises `invalid-state`; `docs/controller-lifecycle.md`
    says so for every controller.
  - The consumer owns `class`, `type`, `data-variant`, `data-size`, `disabled` and `aria-label`. `aria-pressed` is
    the consumer's in the markup and the controller's from `createToggle` until `destroy()`, which leaves it at its
    last value. The controller adds no attribute and keeps no copy of the state.
  - A missing `aria-pressed`, or a value other than `true` or `false`, raises `invalid-markup`
    `toggle/invalid-pressed`. The controller does not normalize it.
  - `createToggle` checks only the tag and `aria-pressed`. `setPressed` raises `invalid-argument`
    `toggle/not-a-boolean` for a value that is not a boolean, instead of coercing it. The controller checks neither
    `disabled` nor `aria-disabled`; the documentation names only `disabled`.
  - A native controller module is `<name>.ts`, tested by `<name>.test.mjs` beside it, like `retro.ts` and
    `ui-error.ts`.
  - The lifecycle, error and event-shape checks run with `node --test` on the built entry, against a stand-in
    element. The criteria that need a browser are story play functions. The nine Node tests are the evidence of the
    issue's controller checklist, without criterion text of their own.
  - The toggle's declarations add `ui:toggle-change` to `GlobalEventHandlersEventMap`.
  - The criteria that start from an unpressed, enhanced toggle are steps of the ported `Ghost` story. The pressed
    look is checked in `SecondaryPressed` and `GhostPressed`, on copies in the eleven theme scopes. A play function
    creates the controller, and the meta's `beforeEach` cleanup destroys it.
  - A toggle without `data-variant` renders `secondary`, as a button does. 0.7's `Toggle` defaulted to `ghost`; the
    migration notes say to write `data-variant="ghost"`.
  - A pull request whose published tarball is unchanged adds no changeset.
- **Reason**: `ui:toggle-change` is the form the migration plan gives as its example, and it names the component as
  error codes do. The handle is the plan's proposed shape, and a setter method is covered by the lifecycle page.
  Restoring `aria-pressed` on `destroy()` would write after the user's last change, and D-08 asks only that added
  attributes go. A `<button>` without `aria-pressed` is not a toggle button for assistive technology, and rejecting
  it means the controller never adds an attribute. Coercion would let `setPressed('false')` press the toggle. The
  browser dispatches no click to a disabled button, and D-05 drops `focusableWhenDisabled`, the main use of
  `aria-disabled` on a button. The case-insensitive file system hazard of `toggle.ts` beside `Toggle.tsx` does not
  apply: the package is developed and consumed only on Linux. The stand-in makes listeners and own properties
  observable, which a browser does not, and needs no new development dependency (D-04). The event map types
  `event.detail` for listeners on elements, `document` and `window`. A rule making a bare toggle ghost would copy
  the ghost rules and make a bare toggle differ from a bare button. AGENTS.md asks for a changeset only for a
  contract or style change.
- **Decided by**: Mirza Merdovic
- **Revisit when**: UI-057 decides a naming rule that `ui:toggle-change` does not follow; a consumer needs a focusable
  disabled toggle; ToggleGroup (UI-037) needs another handle shape; the package is developed or consumed on a
  case-insensitive file system; a DOM library or a browser test project for non-story tests is approved.
- **Issue**: #101
