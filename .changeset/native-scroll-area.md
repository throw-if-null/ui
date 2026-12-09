---
'@throw-if-null/ui': patch
---

The native ScrollArea markup is one `<div class="ui-scroll-area">` that scrolls itself: it gains
`overflow: auto`, `overscroll-behavior: contain`, `scrollbar-width: thin` and a scrollbar thumb in
the border color. Every legacy ScrollArea root contains a viewport, so no legacy markup matches the
new rule and `ScrollArea` renders as before; its focus-ring rule now also lists the native scroll
element, which the legacy markup never matches.
