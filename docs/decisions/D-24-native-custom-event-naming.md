# D-24 Native custom event naming

- **Date**: 2026-12-06
- **Decision**: A native controller's `ui:` event is named `ui:<component>-<transition>`, with the user-facing
  statement in [`docs/native-contract.md`](../native-contract.md) ("Custom events"):
  - `<component>` is the component's kebab-case name: the string its error-code prefix uses
    (`UiErrorCode<'toggle'>`) and its native module is named after (`toggle.ts`). A CSS class hook that differs,
    such as `ui-menu` for DropdownMenu, is not canonical. DropdownMenu's name is `dropdown-menu`.
  - `<transition>` is one lowercase word or a hyphenated phrase from a closed vocabulary, which
    `native-contract.md` states:
    - `change`: the controller applied new state it owns, as the native `change` event reports a form control's
      value.
    - `close-request`: the user asks for a close that the controller does not perform itself.
  - No part of a composite component enters the name: an event dispatches on the component root (D-01).
  - `detail` is a flat object. For a transition the controller applies, its properties are the state names the
    handle exposes, in camelCase, and carry the state after the transition: `{ pressed }`. For a request, whose
    controller applies no state, `detail` names the gesture: `{ reason: 'escape' }`.
  - `ui:toggle-change` conforms. No exceptions are listed.
- **Reason**: The component segment keeps one `detail` type per event name, which the
  `GlobalEventHandlersEventMap` augmentation D-20 made for `ui:toggle-change` needs: a component-free name such as
  `ui:change` would have to type the `detail` of Toggle, ToggleGroup, DropdownMenu and Select with one interface,
  or drop the typing. The segment also names the event the way error codes name a failure
  (`toggle/not-a-button`), and keeps it readable on a `document` or `window` listener, which the event reaches by
  bubbling. The component-free style of Shoelace (`sl-change`) and Ionic (`ionChange`) was rejected for these
  reasons, and because it would have made `ui:toggle-change` an exception, which UI-057 forbids. A tense
  vocabulary, as Carbon Web Components mark cancelable before-events with `being-`, was rejected: D-01 allows
  only non-cancelable events after the state is applied, so no before-tense exists.
- **Decided by**: Mirza Merdovic
- **Revisit when**: a controller needs a transition outside the vocabulary; a second gesture requests a close, so
  `reason` needs a second value; a consumer needs a cancelable before-event, which D-01 forbids.
- **Issue**: #103
