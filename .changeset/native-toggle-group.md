---
'@throw-if-null/ui': patch
---

The native ToggleGroup controller makes the toggles of a group share one value: a `<button
class="ui-button ui-toggle">` with `aria-pressed` and a non-empty `value` inside an element with
`role="group"` joins the group, pressing one releases the others, the `multiple: true` option keeps
several pressed, and `aria-disabled="true"` on the group disables every toggle. The controller owns
the toggles' `aria-pressed`, their one roving tab stop and the `disabled` it applies, and reports
the value in `ui:toggle-group-change` on the group. The lifecycle skeleton the three controllers
share (the mark, the already-enhanced check, the listener group, the idempotent destroy and the
destroyed guard) moves into the new `src/controller-lifecycle/` crosscut, so the emitted native
modules change and no stylesheet rule does.
