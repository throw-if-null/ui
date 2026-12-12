---
'@throw-if-null/ui': patch
---

The native Tooltip controller lands (UI-033): `createTooltip` shows a `<div popover="manual"
role="tooltip">` while the pointer hovers or the keyboard focus rests on a trigger `<button
aria-describedby="…">`, with the hover and focus timing, Escape, the persistence while the pointer
is over the tooltip (WCAG 1.4.13) and the positioning of the `src/positioning/` crosscut, consumed
unchanged (D-28). `createTooltipGroup` is the caller-created timing scope that replaces
`TooltipProvider`'s shared `delay` (D-08: no module state). The controller consumes the
`src/controller-lifecycle/` crosscut (D-30), dispatches no `ui:` event (D-24), and adds no markup
while the tooltip is closed. `tooltip.css` gains the native popover rules beside the legacy
selectors, which keep the legacy rendering unchanged. The emitted modules change: `tooltip.js`
joins `dist/native/` and its graph carries `positioning.js` and `controller-lifecycle.js`.
