---
'@throw-if-null/ui': patch
---

The package stylesheet styles the native dropdown menu: the menu is the popover itself, positioned
by the new `src/positioning/` crosscut (D-28) with the `--available-height`, `--anchor-width` and
`--transform-origin` custom properties and the `data-side`/`data-align` attributes the CSS reads.
The menu enters with `@starting-style` and leaves with `overlay` and `allow-discrete` where the
browser supports them. The item highlight rule pairs the native `:focus` with Base UI's
`[data-highlighted]` and the disabled rule pairs the native `:disabled` with `[data-disabled]`,
each native selector first and the legacy selector after it, both with the same specificity, which
the DOM capture pairs exactly; the legacy rendering is unchanged. The popover-only rules
(`position: fixed`, the item reset for the real `<button>` items) key on `[popover]`, which the
legacy markup never matches.
