---
"@throw-if-null/yesteryear": patch
---

The public class contract is now explicit (D-38): the `ui-*` classes, configuration attributes and custom properties each component page documents are public; undocumented selectors carry the `ui-__` marker and may change in any release; palette token names are internal. The stylesheet's internal selectors are marked on landing — the hidden form input the select controller writes becomes `ui-__select-input`, the docked panel's keyframes become `ui-__docked-panel-in-left/right`, and the slider's internal gradient custom property becomes `--ui-__slider-gradient`. No documented hook changed, and a build-level test now protects every documented hook against the built stylesheet in both directions.
