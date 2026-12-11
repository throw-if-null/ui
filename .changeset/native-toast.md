---
'@throw-if-null/ui': patch
---

The package stylesheet styles the native toast manager: the viewport it creates or the caller
supplies is a `<div class="ui-toast-viewport" role="region" aria-label="Notifications"
tabindex="0">`, and each toast it creates is the window chrome with the title, a ghost icon-sm
Close button and the description, with `data-type="error"` giving the title bar the danger colors.
A toast the manager holds over the limit or closes gets `hidden`, from which it fades out while
`display` waits for the transition (the close works without the transition where the browser does
not keep the element rendered); a newly shown toast fades in from `@starting-style`, and
`prefers-reduced-motion: reduce` turns the exit transition off. Every new rule matches only the
native markup, so the legacy rendering is unchanged. Swipe dismissal, `data-limited` and the F6
shortcut stay with the legacy markup (D-05); the live-region announcements are UI-039.2.
