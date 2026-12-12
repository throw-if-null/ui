---
'@throw-if-null/ui': patch
---

The native Toast manager announces every toast through a live region it creates with the viewport:
a polite `status` region, and an assertive `alert` region for a `priority: 'high'` toast (D-05).
A region persists and its content is replaced, so a screen reader announces the newest message and
never re-reads an older one, and the manager never moves focus. The regions are visually hidden
(the new `.ui-toast-announce` class in the stylesheet); the viewport, the toasts and the legacy
rendering are unchanged. The manager also removes the regions in `destroy()`.
