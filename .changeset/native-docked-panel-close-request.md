---
'@throw-if-null/ui': patch
---

The native DockedPanel gains its close-request controller: Escape with focus inside the panel dispatches
`ui:docked-panel-close-request` with `detail: { reason: 'escape' }`, and an Escape a nested popup already
handled (its keydown is default-prevented) dispatches nothing. The consumer performs the close. No stylesheet
rule changes; the emitted native modules do.
