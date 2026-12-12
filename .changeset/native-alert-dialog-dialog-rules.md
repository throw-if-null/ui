---
'@throw-if-null/ui': patch
---

The AlertDialog migration (UI-030) adds the native `<dialog>` rules beside the Base UI popup rules in
`alert-dialog.css`: the dialog's position and closed-state hiding, its entry transition through
`@starting-style`, its exit transition behind `@supports (overlay: auto)` (D-05), and the scroll lock
behind an open modal dialog. Every rule styles only the native markup and reads semantic tokens; the
legacy rendering is unchanged. The backdrop keeps the shared `dialog.ui-chrome::backdrop` of
`window-chrome.css`.
