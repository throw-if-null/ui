---
'@throw-if-null/ui': patch
---

The native DropdownMenu controller owns the radio items (`UI-032.2`): a `<button role="menuitemradio">`
with a `value` and an initial `aria-checked` is managed like the other items, and activating it makes it
its group's only checked item — the group is the item's nearest `role="group"` ancestor inside the menu,
or the menu. Because the checked state is state the controller owns and the platform has no event for it,
the controller dispatches `ui:dropdown-menu-change` on the menu after it applied the state, with
`detail: { value }`, the checked value (D-01, D-24 — the existing `change` transition; the event and its
detail shape are proposed in the pull request). The handle exposes that state as `value`, and a new
`closeOnClick` option (default `true`, the legacy behavior) keeps the menu open on activation when set to
`false`. The stylesheet shows the always-present radio dot only inside an item with
`aria-checked="true"`. The emitted native modules change — the menu module grows — and no legacy rule
does.
