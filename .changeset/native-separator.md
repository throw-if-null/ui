---
'@throw-if-null/ui': patch
---

The horizontal style of `.ui-separator` also applies to `:not([aria-orientation="vertical"])` and its vertical
style to `[aria-orientation="vertical"]`, not only to Base UI's `data-orientation`. An `<hr class="ui-separator">`
gets its default margin reset. `Separator` renders as before: Base UI sets `data-orientation` together with
`aria-orientation`.
