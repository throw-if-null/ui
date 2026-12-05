# D-21 Native Dialog

- **Date**: 2026-12-05
- **Decision**: The choices PR #104 marked for review, accepted as proposed, except that CI runs the dialog tests in
  Firefox and WebKit too. The transition choice narrows D-05, and the test choice is the committed real-browser test
  that D-19 left to its own decision:
  - A `*.test.mjs` may drive Playwright's browsers from `node --test` with trusted keyboard and mouse input, for
    behavior that a story's emulated input cannot produce. CI installs the browsers before `npm run test:native` and
    runs the dialog tests in Chromium, Firefox and WebKit (`UI_ENGINES`). Locally they run in Chromium unless
    `UI_ENGINES` lists more engines.
  - `createDialog(dialog, { closeOnBackdropClick })` returns a handle with only `destroy()`. At creation it wires
    every `<button>` whose `commandfor` names the dialog and whose `command` is `show-modal`, also where the browser
    runs invoker commands itself. It does not use `closedby`.
  - A backdrop click closes the dialog with `close()`: it fires `close` and no `cancel`, so a `cancel` listener
    cannot keep the dialog open on a backdrop click.
  - The controller dispatches no `ui:` event. The dialog's `close` and `cancel` events report what happened.
  - The page behind an open modal `ui-dialog` does not scroll: `:root:has(dialog.ui-dialog:modal)` sets
    `overflow: hidden`.
  - The dialog fades in at the D-02 floor. Its backdrop fades in where the browser animates `::backdrop`, which
    Firefox 132 does not. The dialog and its backdrop fade out only where the browser supports `overlay`.
  - No workaround for engine defects: the documentation names Escape in a text field in WebKit 18.2 and Safari's
    focus after a mouse click as browser caveats.
  - One `<form method="dialog">` holds the footer and the close button.
  - `dialog.ui-chrome::backdrop` sits in `window-chrome.css`, so every modal `<dialog class="ui-chrome">` gets it.
  - The backdrop click and the focus return are tested both in the story, with emulated input, and in
    `dialog.test.mjs`, with trusted input.
- **Reason**: An emulated Escape is not a close request for a native `<dialog>`, and inertness, scrolling and the
  backdrop need trusted input. D-02 adds Firefox and WebKit for a component whose behavior depends on the engine, and
  the floor engines gave different results. The floor browsers have neither invoker commands nor `closedby`. Wiring
  triggers in every browser keeps one code path, which current engines test when the `command` event is cancelled.
  The CSS scroll lock needs no script and holds at the floor. Firefox 132 animated neither a `::backdrop` transition
  nor a keyframes animation. A `keydown` fallback for Escape would have to tell the browser's close request from its
  absence and adds code that current engines never run. One form keeps the legacy popup's DOM order, and the
  screenshots are byte-identical.
- **Decided by**: Mirza Merdovic
- **Revisit when**: The floor supports invoker commands or `closedby`; Safari shows the Escape or focus defect; a
  consumer needs to keep a dialog open on a backdrop click, or needs triggers added after the controller is created;
  the scroll lock shifts the layout where the browser draws classic scrollbars.
- **Issue**: #104
