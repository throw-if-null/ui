---
"@throw-if-null/ui": patch
---

The disabled style of `.ui-button` also applies to `:disabled` and `aria-disabled="true"`, not only to Base UI's `data-disabled`. `.ui-button` has no text decoration, so a link styled as a button is not underlined. A file input that is a direct child of a `.ui-button` is visually hidden and stays focusable, and the `.ui-button` shows the focus ring while the input has keyboard focus. `Button` renders as before: Base UI sets `data-disabled` together with `disabled` or `aria-disabled="true"`.
