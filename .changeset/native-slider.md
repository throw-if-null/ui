---
'@throw-if-null/ui': patch
---

The package stylesheet styles the native single-thumb slider: `<input type="range" class="ui-slider">`
with `min`, `max`, `step` and `value`, the browser's keyboard and disabled behavior, and the engine
pseudo-elements for the track and the thumb. The filled part of the track is a gradient sized by
`--ui-slider-fill`, which the stylesheet derives from the value, min and max attributes where the
browser parses typed `attr()`; a consumer sets `--ui-slider-fill` to keep the fill with a value that
changes. The disabled rule lists the native `:disabled` first and keeps Base UI's
`[data-disabled]` on the control after it, which the DOM capture pairs exactly, so the legacy
rendering is unchanged. The multi-thumb slider stays with Base UI until UI-036.
