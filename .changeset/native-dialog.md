---
"@throw-if-null/ui": patch
---

The stylesheet styles a native modal `<dialog class="ui-chrome ui-dialog">`: it keeps the dialog's position and size, hides it while it is closed, fades it and its `::backdrop` in when it opens and, where the browser supports `overlay`, out when it closes. The backdrop is `--ui-color-overlay`, and the page behind an open modal `ui-dialog` does not scroll. The new rules match only a `<dialog>` element, so `Dialog` renders as before.
