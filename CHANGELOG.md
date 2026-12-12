# @throw-if-null/ui

## 0.7.8

### Patch Changes

- 0d866a9: The native Toast and DropdownMenu controllers consume the `src/controller-lifecycle/` crosscut
  (D-30) like the other controllers do: the mark, the already-enhanced check, the listener group,
  the idempotent `destroy()` and the destroyed guard are the crosscut's, and each controller passes
  its cleanup through the crosscut's `onDestroy` hook. The codes stay; the two lifecycle messages
  become the crosscut's generated wording, which `ui-error.ts` allows in any release. The emitted
  native modules change — the two controller modules shrink and `controller-lifecycle.js` joins
  their graphs — and no stylesheet rule does.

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
