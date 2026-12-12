---
'@throw-if-null/ui': patch
---

Sheet migrates to the native markup (UI-031): a full-height modal `<dialog class="ui-chrome
ui-sheet" data-side>` styled at its side. The new `createSheet` controller (D-21's model, with the
sheet's own mark and error codes) opens the sheet from its `show-modal` trigger buttons and closes
it on a backdrop click; Escape, focus, inertness, the scroll lock and the `method="dialog"` close
button stay native. `sheet.css` gains native-only rules for the `<dialog>`: the browser's modal
centering and size limits give way to the side anchoring and full height, the entry slide runs from
`@starting-style` and the exit slide where the browser supports `overlay`, the page behind an open
modal sheet does not scroll, and `prefers-reduced-motion: reduce` turns the slide-in off. Every new
rule matches only the native markup, so the legacy rendering is unchanged.
