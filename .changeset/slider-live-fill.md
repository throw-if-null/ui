---
"@throw-if-null/yesteryear": minor
---

`createSlider` keeps the filled part of a `ui-slider` range's track at its live value in the engines that have no live filled-track pseudo-element, writing the inline `--ui-slider-sync` custom property on every `input` event; the handle's `sync()` moves the fill after a value changed in script or by a form reset. The stylesheet no longer derives the fill from the `value` attribute with typed `attr()`, which the D-02 support floor engines do not parse and which went stale after keyboard or pointer interaction: Firefox paints its native live fill through `::-moz-range-progress` without any script, and an explicit `--ui-slider-fill` still takes the fill over on every engine. The entry exports `createSlider`, and the `./components/slider` subpath loads its module graph.
