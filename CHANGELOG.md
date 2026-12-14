# @throw-if-null/ui

## 1.0.0

### Major Changes

- fd8a165: The package is framework-free HTML, CSS and controllers. The React components, their prop types and the React and Base UI dependencies are removed; `src/index.ts` exports the controllers, and the `./components/*` subpaths load one family's module graph. `@throw-if-null/ui/styles.css` keeps its path, and the 0.7 React line stays available from the `legacy` dist-tag.

## 0.7.9

### Patch Changes

- 07c6cfa: The native DockedPanel gains its close-request controller: Escape with focus inside the panel dispatches
  `ui:docked-panel-close-request` with `detail: { reason: 'escape' }`, and an Escape a nested popup already
  handled (its keydown is default-prevented) dispatches nothing. The consumer performs the close. No stylesheet
  rule changes; the emitted native modules do.
- bd0c0cb: Select: form participation for the custom tier and a styled native `<select class="ui-select">` tier.
- 87e045e: Add the native Toolbar controller (`createToolbar`), its stylesheet pairing, and native story.

## 0.7.8

### Patch Changes

- aba54e1: The AlertDialog migration (UI-030) adds the native `<dialog>` rules beside the Base UI popup rules in
  `alert-dialog.css`: the dialog's position and closed-state hiding, its entry transition through
  `@starting-style`, its exit transition behind `@supports (overlay: auto)` (D-05), and the scroll lock
  behind an open modal dialog. Every rule styles only the native markup and reads semantic tokens; the
  legacy rendering is unchanged. The backdrop keeps the shared `dialog.ui-chrome::backdrop` of
  `window-chrome.css`.
- 2b0d642: The native DropdownMenu controller owns the radio items (`UI-032.2`): a `<button role="menuitemradio">`
  with a `value` and an initial `aria-checked` is managed like the other items, and activating it makes it
  its group's only checked item — the group is the item's nearest `role="group"` ancestor inside the menu,
  or the menu. Because the checked state is state the controller owns and the platform has no event for it,
  the controller dispatches `ui:dropdown-menu-change` on the menu after it applied the state, with
  `detail: { value }`, the checked value (D-01, D-24 — the existing `change` transition; the event and its
  detail shape are proposed in the pull request). The handle exposes that state as `value`, and a new
  `closeOnClick` option (default `true`, the legacy behavior) keeps the menu open on activation when set to
  `false`. The stylesheet shows the always-present radio dot only inside an item with
  `aria-checked="true"`. The emitted native modules change — the menu module grows — and no legacy rule
  does.
- 854a2ad: The package stylesheet styles the native select: the trigger, the option highlight paired with
  Base UI's `[data-highlighted]` as `:focus` (D-13), the disabled option paired with
  `[aria-disabled="true"]`, the always-present selection indicator shown only inside the option with
  `aria-selected="true"`, the placeholder value matched with `:has()` on the `ui-select-root`
  wrapper, and the popup-only popover rules, which the legacy markup never matches. The native
  select consumes the `src/positioning/` crosscut unchanged (D-28). The emitted native modules
  change: the new `select.js` controller joins the graphs of `createSelect`, alongside the shared
  `positioning.js`, `controller-lifecycle.js` and `ui-error.js`.
- 482ee4b: Sheet migrates to the native markup (UI-031): a full-height modal `<dialog class="ui-chrome
  ui-sheet" data-side>` styled at its side. The new `createSheet` controller (D-21's model, with the
  sheet's own mark and error codes) opens the sheet from its `show-modal` trigger buttons and closes
  it on a backdrop click; Escape, focus, inertness, the scroll lock and the `method="dialog"` close
  button stay native. `sheet.css` gains native-only rules for the `<dialog>`: the browser's modal
  centering and size limits give way to the side anchoring and full height, the entry slide runs from
  `@starting-style` and the exit slide where the browser supports `overlay`, the page behind an open
  modal sheet does not scroll, and `prefers-reduced-motion: reduce` turns the slide-in off. Every new
  rule matches only the native markup, so the legacy rendering is unchanged.
- 84fde6f: The native Toast manager announces every toast through a live region it creates with the viewport:
  a polite `status` region, and an assertive `alert` region for a `priority: 'high'` toast (D-05).
  A region persists and its content is replaced, so a screen reader announces the newest message and
  never re-reads an older one, and the manager never moves focus. The regions are visually hidden
  (the new `.ui-toast-announce` class in the stylesheet); the viewport, the toasts and the legacy
  rendering are unchanged. The manager also removes the regions in `destroy()`.
- 0d866a9: The native Toast and DropdownMenu controllers consume the `src/controller-lifecycle/` crosscut
  (D-30) like the other controllers do: the mark, the already-enhanced check, the listener group,
  the idempotent `destroy()` and the destroyed guard are the crosscut's, and each controller passes
  its cleanup through the crosscut's `onDestroy` hook. The codes stay; the two lifecycle messages
  become the crosscut's generated wording, which `ui-error.ts` allows in any release. The emitted
  native modules change — the two controller modules shrink and `controller-lifecycle.js` joins
  their graphs — and no stylesheet rule does.
- 4b10a5e: The native Tooltip controller lands (UI-033): `createTooltip` shows a `<div popover="manual"
  role="tooltip">` while the pointer hovers or the keyboard focus rests on a trigger `<button
  aria-describedby="…">`, with the hover and focus timing, Escape, the persistence while the pointer
  is over the tooltip (WCAG 1.4.13) and the positioning of the `src/positioning/` crosscut, consumed
  unchanged (D-28). `createTooltipGroup` is the caller-created timing scope that replaces
  `TooltipProvider`'s shared `delay` (D-08: no module state). The controller consumes the
  `src/controller-lifecycle/` crosscut (D-30), dispatches no `ui:` event (D-24), and adds no markup
  while the tooltip is closed. `tooltip.css` gains the native popover rules beside the legacy
  selectors, which keep the legacy rendering unchanged. The emitted modules change: `tooltip.js`
  joins `dist/native/` and its graph carries `positioning.js` and `controller-lifecycle.js`.

## 0.7.7

### Patch Changes

- d5746d5: The package stylesheet styles the native dropdown menu: the menu is the popover itself, positioned
  by the new `src/positioning/` crosscut (D-28) with the `--available-height`, `--anchor-width` and
  `--transform-origin` custom properties and the `data-side`/`data-align` attributes the CSS reads.
  The menu enters with `@starting-style` and leaves with `overlay` and `allow-discrete` where the
  browser supports them. The item highlight rule pairs the native `:focus` with Base UI's
  `[data-highlighted]` and the disabled rule pairs the native `:disabled` with `[data-disabled]`,
  each native selector first and the legacy selector after it, both with the same specificity, which
  the DOM capture pairs exactly; the legacy rendering is unchanged. The popover-only rules
  (`position: fixed`, the item reset for the real `<button>` items) key on `[popover]`, which the
  legacy markup never matches.
- 4bbd89e: The package stylesheet styles the native toast manager: the viewport it creates or the caller
  supplies is a `<div class="ui-toast-viewport" role="region" aria-label="Notifications"
  tabindex="0">`, and each toast it creates is the window chrome with the title, a ghost icon-sm
  Close button and the description, with `data-type="error"` giving the title bar the danger colors.
  A toast the manager holds over the limit or closes gets `hidden`, from which it fades out while
  `display` waits for the transition (the close works without the transition where the browser does
  not keep the element rendered); a newly shown toast fades in from `@starting-style`, and
  `prefers-reduced-motion: reduce` turns the exit transition off. Every new rule matches only the
  native markup, so the legacy rendering is unchanged. Swipe dismissal, `data-limited` and the F6
  shortcut stay with the legacy markup (D-05); the live-region announcements are UI-039.2.
- 47186c7: The native ToggleGroup controller makes the toggles of a group share one value: a `<button
  class="ui-button ui-toggle">` with `aria-pressed` and a non-empty `value` inside an element with
  `role="group"` joins the group, pressing one releases the others, the `multiple: true` option keeps
  several pressed, and `aria-disabled="true"` on the group disables every toggle. The controller owns
  the toggles' `aria-pressed`, their one roving tab stop and the `disabled` it applies, and reports
  the value in `ui:toggle-group-change` on the group. The lifecycle skeleton the three controllers
  share (the mark, the already-enhanced check, the listener group, the idempotent destroy and the
  destroyed guard) moves into the new `src/controller-lifecycle/` crosscut, so the emitted native
  modules change and no stylesheet rule does.

## 0.7.6

### Patch Changes

- dcd6cad: The native ScrollArea markup is one `<div class="ui-scroll-area">` that scrolls itself: it gains
  `overflow: auto`, `overscroll-behavior: contain`, `scrollbar-width: thin` and a scrollbar thumb in
  the border color. Every legacy ScrollArea root contains a viewport, so no legacy markup matches the
  new rule and `ScrollArea` renders as before; its focus-ring rule now also lists the native scroll
  element, which the legacy markup never matches.
- 9f0e41e: The package stylesheet styles the native single-thumb slider: `<input type="range" class="ui-slider">`
  with `min`, `max`, `step` and `value`, the browser's keyboard and disabled behavior, and the engine
  pseudo-elements for the track and the thumb. The filled part of the track is a gradient sized by
  `--ui-slider-fill`, which the stylesheet derives from the value, min and max attributes where the
  browser parses typed `attr()`; a consumer sets `--ui-slider-fill` to keep the fill with a value that
  changes. The disabled rule lists the native `:disabled` first and keeps Base UI's
  `[data-disabled]` on the control after it, which the DOM capture pairs exactly, so the legacy
  rendering is unchanged. The multi-thumb slider stays with Base UI until UI-036.

## 0.7.5

### Patch Changes

- c6a9587: The horizontal style of `.ui-separator` also applies to `:not([aria-orientation="vertical"])` and its vertical
  style to `[aria-orientation="vertical"]`, not only to Base UI's `data-orientation`. An `<hr class="ui-separator">`
  gets its default margin reset. `Separator` renders as before: Base UI sets `data-orientation` together with
  `aria-orientation`.

## 0.7.4

### Patch Changes

- 12fff74: The published tarball now includes the native staging build (`dist/native/`), outside the `exports`
  map, for the packed-consumer trial of the framework-free API. It is not part of the public contract
  until 1.0.0.

## 0.7.3

### Patch Changes

- 40970d3: The stylesheet styles a native modal `<dialog class="ui-chrome ui-dialog">`: it keeps the dialog's position and size, hides it while it is closed, fades it and its `::backdrop` in when it opens and, where the browser supports `overlay`, out when it closes. The backdrop is `--ui-color-overlay`, and the page behind an open modal `ui-dialog` does not scroll. The new rules match only a `<dialog>` element, so `Dialog` renders as before.

## 0.7.2

### Patch Changes

- af81b2e: The disabled style of `.ui-button` also applies to `:disabled` and `aria-disabled="true"`, not only to Base UI's `data-disabled`. `.ui-button` has no text decoration, so a link styled as a button is not underlined. A file input that is a direct child of a `.ui-button` is visually hidden and stays focusable, and the `.ui-button` shows the focus ring while the input has keyboard focus. `Button` renders as before: Base UI sets `data-disabled` together with `disabled` or `aria-disabled="true"`.

## 0.7.1

### Patch Changes

- 5b562ab: The pressed style of `.ui-toggle` also applies to `aria-pressed="true"`, not only to Base UI's `data-pressed`. `Toggle` renders as before: Base UI sets both attributes together.

## 0.7.0

### Minor Changes

- 220f447: Add `ToastProvider` and `createToastManager`: toasts in the bottom-right corner, shown as small windows with a close button. `type: 'error'` colors the title bar with the danger color. Add the `--ui-z-toast` token.

## 0.6.0

### Minor Changes

- 5f540f4: - Add `Toolbar` and `ToolbarButton`: a framed row of controls with arrow-key focus.
  - Add `showIcon` to `SelectTrigger`. `false` hides the chevron.
  - Add the `--ui-color-divider` and `--ui-font-weight-semibold` tokens.
  - `DockedPanel` has a plain header in the page's colors, at title bar height, and the raised surface as its background.
  - `Separator` and the menu and select separators are 1px lines in `--ui-color-divider`, lighter than outlines.
  - `Label` uses the body font, semibold.
  - Ghost buttons take the text color of what they sit on.

## 0.5.0

### Minor Changes

- 53be773: Add `DockedPanel`, a non-modal panel attached to the left or right edge of its parent. It has a title bar with an optional close button, takes the parent's height, and scrolls its body. Escape inside the panel closes it.

### Patch Changes

- 53be773: Close buttons and other ghost buttons on a title bar take the title bar's text color. The close buttons of `Dialog` and `Sheet` also take its hover and focus colors. Before, they used the page text color, which fails contrast on the retro title bars.

## 0.4.0

### Minor Changes

- 56527f3: Add color palettes and a dark mode to the retro theme.
  
  - `data-palette` selects `teal` (the default), `blue`, `lavender`, `orange` or `brown`.
  - `data-mode` selects `light` (the default) or `dark`.
  - Put both attributes on the same element as `data-theme`.
  - `retroPalettes` exports the palette values. `RetroPalette` and `ColorMode` are their types.
  - In every palette and mode, text meets WCAG AA contrast (4.5:1), and outlines and focus rings meet 3:1.
  
  `InputGroup`'s icon cell uses the surface color and muted text instead of the accent color.

## 0.3.0

### Minor Changes

- ae20527: Add `Text` (body text with `size` and `tone`) and `Overline` (small uppercase label in the heading font).

## 0.2.0

### Minor Changes

- f144a2d: Make the retro theme easier on the eyes, and add Select, Toggle and ToggleGroup.
  
  - Retro palette: grey-green surfaces, teal title bars, dark slate text and outlines instead of near-black, orange kept as the accent, lighter shadows.
  - Retro body text uses IBM Plex Sans (bundled, OFL). Titles, labels and buttons keep Space Mono.
  - New semantic tokens `--ui-color-titlebar-hover` and `--ui-color-titlebar-focus`. Inside a title bar, `--ui-color-surface-hover` and `--ui-color-focus` take these values.
  - New components: `Select` (`SelectTrigger`, `SelectValue`, `SelectContent`, `SelectItem`, `SelectSeparator`), `Toggle`, `ToggleGroup`.

## 0.1.0

### Minor Changes

- 7b24cb5: Add the design system's first release:
  
  - Design tokens as CSS custom properties, in a palette layer and a semantic layer.
  - The default theme, and the `retro` light theme (`data-theme="retro"`): peach and cream surfaces, orange title bars, ink outlines, hard offset shadows, Space Mono.
  - Components on Base UI: AlertDialog, Badge, Button, Dialog, DropdownMenu, Input, InputGroup, Label, ScrollArea, Separator, Sheet, Slider, Textarea, Tooltip, Window.
