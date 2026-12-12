---
'@throw-if-null/ui': patch
---

The package stylesheet styles the native select: the trigger, the option highlight paired with
Base UI's `[data-highlighted]` as `:focus` (D-13), the disabled option paired with
`[aria-disabled="true"]`, the always-present selection indicator shown only inside the option with
`aria-selected="true"`, the placeholder value matched with `:has()` on the `ui-select-root`
wrapper, and the popup-only popover rules, which the legacy markup never matches. The native
select consumes the `src/positioning/` crosscut unchanged (D-28). The emitted native modules
change: the new `select.js` controller joins the graphs of `createSelect`, alongside the shared
`positioning.js`, `controller-lifecycle.js` and `ui-error.js`.
