# Native migration: component parity matrix

Inventory at `93f3107` (0.7.0). Sources: `src/index.ts`, every component's `.tsx`, `.css` and story, Base UI 1.9.0
as installed, and roach `main` at `c28dfdd` (the only consumer). The rendered DOM that UI-003 captured confirms the Base
UI markup, attributes and focus behavior stated here: [`dom-baseline/`](dom-baseline/) holds one file per family, and
README's "Legacy baseline" section says how to refresh it. Each family's "Not tested today" list names behavior that
no story asserts; the family's issue adds those criteria. Issue keys (`UI-xxx`) map to issue numbers in
[#31](https://github.com/throw-if-null/ui/issues/31).

Category: **A** CSS on semantic HTML, **B** native browser behavior, **C** local DOM controller, **D** difficult
parity that needs a PoC or a decision.

## 1. Summary

| Family | Value exports | Base UI module | roach uses | Category | Parity risk | Issue |
|---|---|---|---|---|---|---|
| Button | 1 | `button` | yes, incl. `render={<label/>}` | A/B | Low: disabled non-button element | UI-015 |
| Input, InputGroup | 2 | `input` | yes | A/B | Low | UI-015, UI-022 |
| Label | 1 | — | yes | A | None | UI-015 |
| Textarea | 1 | — | yes | A/B | Low: `field-sizing` support | UI-022 |
| Badge | 1 | — | yes | A | None | UI-020 |
| Separator | 1 | `separator` | yes | A | Low: orientation hook, `<hr>` margins | UI-020 |
| Text | 1 | — | yes | A | None | UI-021 |
| Overline | 1 | — | yes | A | None | UI-021 |
| Window | 1 | — | yes | A | Low: consumer supplies IDs | UI-023 |
| DockedPanel | 1 | — (uses ScrollArea) | yes, with nested Select | A/C | Medium: nested Escape | UI-024, UI-034 |
| ScrollArea | 1 | `scroll-area` | yes | B/D | Medium: overlay scrollbar look | UI-025 |
| Dialog | 8 | `dialog` | yes, controlled | B/C | Medium: outside click, exit transition, scroll lock | UI-016 |
| AlertDialog | 9 | `alert-dialog` | yes, controlled | B | Low with `method="dialog"` | UI-030 |
| Sheet | 8 | `dialog` | yes, controlled | B/C | Medium: as Dialog, plus slide-out | UI-031 |
| DropdownMenu | 7 | `menu` | yes, radio group + item | C/D | High: APG keyboard, positioning | UI-032 |
| Select | 6 | `select` | yes, 3 instances, swatches | C/D | High: listbox, positioning, forms | UI-035 |
| Slider | 1 | `slider` | yes, single thumb | B (single) / D (multi) | Low single, high multi | UI-026, UI-036 |
| Toggle | 1 | `toggle` | yes, incl. `[data-pressed]` CSS | C | Low | UI-017 |
| ToggleGroup | 1 | `toggle-group` | yes, single selection | C | Medium: roving focus | UI-037 |
| Toolbar | 2 | `toolbar` | yes, 2 toolbars | C | Medium: composition | UI-038 |
| Tooltip | 4 | `tooltip` | yes, 4 files, delay 0 | C/D | Medium: positioning, WCAG 1.4.13 | UI-033 |
| Toast | 2 | `toast` | errors only | C/D | Medium: live regions | UI-039 |
| Tokens, themes, palettes | 1 (`retroPalettes`) | — | yes | A | None | UI-011 |

62 value exports and 69 type exports. roach imports 55 value exports. Unused: `DialogClose`, `DialogDescription`,
`DialogTrigger`, `SheetClose`, `SheetDescription`, `SheetFooter`, `SheetTrigger`.

Every exported `*Props` type that extends `ComponentProps<typeof Base…>` publishes Base UI's whole prop surface,
including `render`, state-function `className` and `style`, and Base UI event details. None of that has a native
equivalent. It is removed at 1.0.0 (D-03, D-05), and the migration guide (UI-044) maps each roach usage.

## 2. Per family

### Button

- **Exports**: `Button`; types `ButtonProps`, `ButtonSize`, `ButtonVariant`.
- **Base UI provides**: `<button type="button">`, `data-disabled` beside `disabled`, `focusableWhenDisabled`, and
  `nativeButton={false}` for a non-button element. On a `<label>`, it adds `role="button"` and `tabindex="0"`, and
  Enter and Space activate it. Disabled, the `<label>` has `aria-disabled="true"`, `data-disabled` and
  `tabindex="-1"`: Tab skips it, and a click does not reach the input inside it.
- **CSS hooks**: `data-variant`, `data-size` (set by the wrapper), `[data-disabled]` (Base UI), `:hover`, `:active`,
  `:focus-visible`. No attribute means `secondary` and `md` already.
- **Stories**: `Secondary` click calls once; `Disabled` click does not call; variant and size stories render and
  pass a11y; `IconOnly` named by `aria-label`.
- **roach**: every variant and size, `type="submit"`, `disabled`, `aria-expanded`, and
  `<Button nativeButton={false} render={<label />} disabled>` around a hidden file input.
- **Native target**: `<button class="ui-button" data-variant data-size type>`. Disabled look from `:disabled` and from
  `[aria-disabled="true"]` for a `<label>` or `<a>`. No JS.
- **Not tested today**, to add as criteria: Enter and Space activate the button, the focus ring, and a disabled
  `<label>` button that Tab skips and whose click does not reach its input.

### Input, InputGroup

- **Exports**: `Input`, `InputGroup`; types `InputProps`, `InputGroupProps`.
- **Base UI provides**: `<input>` with Field integration attributes (unused by CSS).
- **CSS hooks**: `:disabled`, `:focus-visible`, `::placeholder`, `.ui-input-group:focus-within`.
- **Stories**: label association and typing; `ForwardsRef` (a React `ref` reaches the input).
- **roach**: `type` text/number/url, `min`, `step`, `readOnly`, `autoFocus`, `ref`, controlled `value`, key handlers.
- **Native target**: `<input class="ui-input">`; `<div class="ui-input-group"><span class="ui-input-group-icon"
  aria-hidden="true">…</span><input class="ui-input"></div>`. No JS.
- **Not tested today**, to add as criteria: a disabled input does not take typing, and the group's icon is hidden from
  assistive technology.

### Label, Textarea, Badge, Text, Overline

Plain elements with classes today; the wrappers add `data-variant` (Badge), `data-size`/`data-tone` (Text), and the
element choice (`as`). Native targets are the same elements and attributes. Stories: Label and Textarea association,
Text tag and zero margin, Overline heading role and `text-transform`. `Textarea` uses `field-sizing: content`, which
some browsers lack; the fallback is the fixed `min-height` and vertical resize. Not tested today, to add as criteria:
typing into Textarea, and Textarea growing with its content.

### Separator

- **Base UI provides**: `<div role="separator" aria-orientation data-orientation>`, with both attributes in either
  orientation.
- **CSS hooks**: `[data-orientation="horizontal"|"vertical"]`.
- **Native target**: `<hr class="ui-separator">` (horizontal) and `<hr class="ui-separator"
  aria-orientation="vertical">`; CSS keys on `aria-orientation` and resets `<hr>` margins. Visual check of roach's
  `groupSeparator` override.
- **Not tested today**, to add as criteria: the separator role and its vertical orientation. The stories only render.

### Window

- **Exports**: `Window`, `WindowProps` (`title`, `onClose`, `closeLabel`).
- **Behavior**: `<section aria-labelledby>` with a `useId` title, optional close button calling `onClose`.
- **Stories**: named region; close calls once.
- **Native target**: `<section class="ui-chrome ui-window" aria-labelledby="…">`, title bar, optional
  `<button class="ui-button" data-variant="ghost" data-size="icon-sm" aria-label="Close">` with the close SVG. The
  consumer supplies IDs and handles the click. No JS.

### DockedPanel

- **Exports**: `DockedPanel`, `DockedPanelProps`, `DockedPanelSide`.
- **Behavior**: `<section aria-labelledby data-side>`, slide-in keyframes (reduced-motion off), header at title-bar
  height, ScrollArea body, close button, and an Escape handler on the section that skips `defaultPrevented` events.
- **Stories**: fills a 320 px parent; close color equals title color; close button and Escape inside each call once;
  Escape in an open Select closes only the Select.
- **roach**: `id`, `closeLabel`, `onClose`, `side="left"`, `className`; contains a Select.
- **Native target**: CSS-only structure (UI-024) plus a controller that turns Escape inside the panel into a close
  request (UI-034). Every popup controller that consumes Escape must cancel the `keydown` event, or the panel closes
  too: native popovers do not cancel it.
- **Not tested today**, to add as criteria: Escape in an open DropdownMenu inside the panel closes only the menu, and
  Escape pressed outside the panel does not close it.

### ScrollArea

- **Base UI provides**: Root, Viewport, Scrollbar, Thumb; overlay scrollbar visible while hovering or scrolling;
  thumb geometry; `data-hovering`, `data-scrolling`.
- **Stories**: `LongList` renders and passes a11y (no play function).
- **Native target**: `<div class="ui-scroll-area" tabindex="0">` with `overflow: auto`, `overscroll-behavior: contain`,
  `scrollbar-width: thin`, `scrollbar-color` from tokens. The always-visible thin scrollbar differs from today's overlay
  scrollbar; D-05 accepts the difference, subject to the UI-025 screenshot review.
- **Not tested today**, to add as criteria: the overflowing viewport takes focus (`tabindex="0"`) and scrolls with the
  keyboard, the scrollbar shows on hover and while scrolling, and dragging the thumb scrolls.

### Dialog

- **Exports**: `Dialog`, `DialogTrigger`, `DialogClose`, `DialogContent` (`showCloseButton`, `closeLabel`),
  `DialogHeader`, `DialogTitle`, `DialogDescription`, `DialogFooter`, and their 8 props types.
- **Base UI provides**: portal to `<body>`, backdrop element, modal focus trap, initial focus on the first tabbable
  element, focus return to the trigger, outside-click and Escape dismissal, page scroll lock (`overflow: hidden` on
  `<body>`), `aria-hidden="true"` on the rest of the page, `aria-labelledby`/`aria-describedby` wiring, mount until
  the exit transition ends (`data-starting-style`/`data-ending-style`), nested dialogs.
- **Stories**: named dialog with description; close button color equals title color; close button and Escape close.
- **roach**: always controlled (`open`, `onOpenChange`), content and footer `className`.
- **Native target**: `<dialog class="ui-chrome ui-dialog" aria-labelledby aria-describedby>` opened with
  `showModal()`, `::backdrop` with `--ui-color-overlay`, close button in `<form method="dialog">`. Page scroll lock in
  CSS with `:root:has(dialog:modal)`. A small controller only for outside-click dismissal; exit transitions run in
  CSS where the browser supports them (D-05).
- **Not tested today**, to add as criteria: initial focus, focus return, outside click, Tab staying inside the dialog,
  page scroll lock, nested dialogs.

### AlertDialog

- **Exports**: 9 components and 8 types. `AlertDialogAction` (default `primary`) runs `onClick` then closes;
  `AlertDialogCancel` (default `secondary`) closes; no close button. Initial focus goes to the first footer button
  (Cancel in the stories). A click outside leaves it open and moves focus to `<body>`; Escape closes it.
- **Stories**: Cancel does not call the action; Delete calls it once; both close.
- **roach**: controlled, `AlertDialogTrigger render={<Button variant="danger" …/>}`, Action `onClick` deletes.
- **Native target**: `<dialog role="alertdialog" class="ui-chrome ui-alert-dialog">` with a `<form method="dialog">`
  whose buttons carry `value="cancel"` and `value="confirm"`. The consumer acts on `close` when `returnValue` is
  `confirm`. No JS beyond opening it.
- **Not tested today**, to add as criteria: initial focus, focus return, a click outside does not close it, Escape
  closes it without the action.

### Sheet

As Dialog, with `side` (`right` default) and slide transitions. roach: two controlled sheets, `showCloseButton={false}`,
`aria-label` on the content. Native target: `<dialog class="ui-chrome ui-sheet" data-side>`. Not tested today, to add
as criteria: Escape, outside click, initial focus, focus return, the left side.

### DropdownMenu

- **Exports**: 7 components and 7 types. `DropdownMenuContent` defaults `side="bottom"`, `align="start"`,
  `sideOffset={6}`; `DropdownMenuRadioItem` closes on select by default (`closeOnClick={false}` keeps it open).
- **Base UI provides**: trigger `aria-haspopup="menu"`/`aria-expanded`, positioning with collision handling,
  `role="menu"`, `menuitem`, `menuitemradio` with `aria-checked`, arrow keys, Home/End, typeahead, Escape and outside
  click close and return focus to the trigger, `data-highlighted`, `data-disabled`, transitions. Opened by a click,
  the menu itself takes focus and ArrowDown then focuses the first item; opened with Enter, the first item takes
  focus. Arrow keys also focus disabled items (`aria-disabled="true"`). The menu is modal: page scroll locks while it
  is open.
- **Stories**: radio item selects, closes, and the menu reopens; action item runs once and closes.
- **roach**: one menu: controlled radio group, separator, one action item, ghost `sm` trigger.
- **Native target**: trigger `<button aria-haspopup="menu" aria-expanded>` and `<div popover role="menu">`; the popover
  gives light dismissal and top-layer stacking; a controller adds APG keyboard and focus, radio state and its
  event, close-on-activate, and positioning (UI-029).
- **Not tested today**, to add as criteria: opening with Enter, Space and ArrowDown, arrow keys, Home/End, typeahead,
  Escape and outside click closing with focus back on the trigger, disabled items, `closeOnClick={false}`.

### Select

- **Exports**: `Select`, `SelectTrigger` (`showIcon`), `SelectValue`, `SelectContent` (`side`, `align`, offsets,
  `alignItemWithTrigger` default `false`), `SelectItem`, `SelectSeparator`, and 6 types; `SelectProps<Value>` is
  generic over the value type.
- **Base UI provides**: `role="combobox"` trigger and `role="listbox"` popup, `items` map for the displayed label,
  placeholder state (`data-placeholder`), keyboard and typeahead, selection indicator, hidden input for forms (a
  visually hidden `<input aria-hidden="true" tabindex="-1">` beside the trigger, rendered even without `name`),
  positioning with `--anchor-width`/`--available-height`, transitions. Opening moves focus to the selected option,
  or to the popup when nothing is selected; arrow keys move focus between options, disabled ones included; Escape
  returns focus to the trigger.
- **Stories**: shows the label, not the value; choosing closes and updates the label; no-chevron trigger works;
  (DockedPanel) Escape closes only the popup.
- **roach**: 3 controlled selects, string values, `items`, `align="end"`, `showIcon={false}`, swatch content in the
  trigger and in items.
- **Native target**: two tiers. A styled native `<select class="ui-select">` for plain text options (CSS only,
  native forms). A custom select for rich options: a combobox trigger and a listbox popup with roving focus
  (D-13), with a hidden input when it has a `name`.
  Values become strings: the generic `Value` type has no HTML equivalent.
- **Not tested today**, to add as criteria: opening with Enter, Space and ArrowDown, arrow keys, Home/End, typeahead,
  Enter choosing the focused option, Escape outside a DockedPanel, outside click, focus back on the trigger, the
  placeholder, a disabled trigger and disabled options, the form value.

### Slider

- **Exports**: `Slider` (`thumbLabel`; one thumb per value), `SliderProps`.
- **Base UI provides**: a `role="group"` root, control, track, indicator (inline `width` in percent) and one thumb per
  value. Each thumb holds a visually hidden `<input type="range">` that has the `slider` role and carries the name
  from `thumbLabel`, `aria-valuenow`, `min`, `max`, `step`, `value` and `disabled`; Tab focuses that input. Keyboard,
  pointer drag, multi-thumb ordering, and `data-disabled` and `data-orientation` on every part.
- **Stories**: ArrowRight raises the value by one (asserts the `aria-valuenow` attribute); disabled renders.
- **roach**: one slider, `min`/`max`/`step`, `value={[n]}`, `thumbLabel`.
- **Native target**: `<input type="range" class="ui-slider" aria-label>`. Firefox styles the filled part with
  `::-moz-range-progress`; Chromium and WebKit need a `--ui-slider-fill` custom property that a small controller sets
  (CSSOM writes are allowed under a strict CSP). A native range has no `aria-valuenow` attribute.
- **Not tested today**, to add as criteria: pointer drag, Home/End and Page Up/Page Down, clamping to `min`, `max` and
  `step`, a disabled slider ignoring keys and Tab, the form value.

### Toggle

- **Exports**: `Toggle` (`variant` `ghost` default, or `secondary`; `size`), `ToggleProps`.
- **Base UI provides**: `<button type="button" aria-pressed data-pressed>`, controlled and uncontrolled pressed state,
  `onPressedChange(pressed, details)`, `value` for a ToggleGroup.
- **CSS hooks**: `.ui-toggle[data-pressed]`, `:not([data-variant="ghost"])`.
- **Stories**: `aria-pressed` false, then true after a click; `onPressedChange(true, …)`.
- **roach**: controlled `pressed`, `onPressedChange`, sizes, `variant="secondary"`, a `--status-color` inline custom
  property, and consumer CSS on `.status[data-pressed]`.
- **Native target**: `<button class="ui-button ui-toggle" type="button" aria-pressed="false">`. A controller flips
  `aria-pressed` on activation and emits one change event; CSS keys on `[aria-pressed="true"]`.
- **Not tested today**, to add as criteria: Space and Enter toggle it, a controlled `pressed`, a disabled toggle.

### ToggleGroup

- **Exports**: `ToggleGroup`, `ToggleGroupProps` (`value`/`defaultValue` arrays, `onValueChange`, `multiple`,
  `disabled`, `orientation`).
- **Base UI provides**: `role="group"` with `data-orientation`, and `data-multiple` when `multiple` is set;
  at-most-one selection unless `multiple`; roving focus: one toggle has `tabindex="0"` and the others `-1`, and the
  tab stop starts on the first toggle even when another one is pressed; arrow keys move focus and the tab stop, and
  Space presses the focused toggle. A disabled group disables every toggle (`disabled`, `aria-disabled="true"`), so
  Tab skips the group.
- **Stories**: pressing one releases the previously pressed one.
- **roach**: five groups, all single-selection, one allowing an empty value, one `disabled`.
- **Native target**: `<div role="group" class="ui-toggle-group" aria-label>`; one group controller owns its toggles'
  `aria-pressed` (no per-toggle controllers inside a group).
- **Not tested today**, to add as criteria: `multiple` keeps several toggles pressed, roving focus with one tab stop,
  pressing the pressed toggle to empty the value, a disabled group, vertical orientation.

### Toolbar

- **Exports**: `Toolbar`, `ToolbarButton`, and 2 types.
- **Base UI provides**: `role="toolbar"`, `aria-orientation`, `data-orientation`, roving tabindex over its items. A
  disabled item stays focusable: it gets `aria-disabled="true"` and `data-disabled` instead of `disabled`, arrow keys
  focus it, and Enter does not activate it.
- **Stories**: named toolbar; toggles keep their own state; ArrowRight/ArrowLeft move focus; hover shows a tooltip.
- **roach**: map tools and zoom. Each map tool is
  `TooltipTrigger render={<ToolbarButton render={<Toggle …/>} />}`; zoom uses ghost buttons, some `disabled`.
- **Native target**: `<div role="toolbar" class="ui-chrome ui-toolbar" aria-label aria-orientation>`; a controller owns
  `tabindex` only. Toggle owns `aria-pressed`; tooltip owns `aria-describedby`. Disjoint attributes let the three
  behaviors share one `<button>`.
- **Not tested today**, to add as criteria: disabled items stay focusable and do not activate, Home/End,
  ArrowUp/ArrowDown in a vertical toolbar, Tab leaving the toolbar in one step.

### Tooltip

- **Exports**: `TooltipProvider` (shared `delay`), `Tooltip`, `TooltipTrigger` (`render` required),
  `TooltipContent` (`side="top"`, `align="center"`, `sideOffset={6}`), and 4 types.
- **Base UI provides**: opens on hover after the delay and on focus, closes on leave, blur and Escape, hoverable popup,
  positioning, transitions. The popup has no `role`, and the trigger gets no `aria-describedby`: assistive technology
  reads only the trigger's own name.
- **Stories**: exactly one button; hover shows, unhover removes; Tab focus shows.
- **roach**: app-wide `TooltipProvider delay={0}`; tooltips on toolbar toggles and buttons.
- **Native target**: `<div role="tooltip" popover="manual" class="ui-tooltip">` and `aria-describedby` on the trigger;
  a controller handles hover/focus timing, Escape, hover persistence (WCAG 1.4.13) and positioning. A shared delay
  becomes a caller-created group object, not module state.
- **Not tested today**, to add as criteria: Escape closes it, the open delay, the popup staying open while hovered
  (WCAG 1.4.13), closing on blur, the trigger's accessible description.

### Toast

- **Exports**: `ToastProvider`, `createToastManager`, `ToastManager`, `ToastProviderProps`.
- **Base UI provides**: manager with `add`/`close`/`update`/`promise`, timers (default timeout), limit 3 (toasts
  beyond the newest three get `data-limited` and `inert`), swipe dismissal (`data-swiping`,
  `--toast-swipe-movement-*`), a `role="region"` viewport named "Notifications" with `aria-live="polite"`,
  `role="dialog"` toasts, F6 viewport focus, `data-type`, transitions. A `priority: 'high'` toast is
  `role="alertdialog"` with `aria-hidden="true"`; a visually hidden `role="alert"` copy of its title and description
  announces it.
- **Stories**: a toast is a named dialog with a description; an error is announced through an alert containing title
  and description and stays until closed.
- **roach**: one module-level manager, `add({ title, description, type: 'error', priority: 'high', timeout: 0 })`
  only, two providers.
- **Native target**: `createToastManager({ viewport })` returning an instance with `add`, `close` and `destroy`; text
  set with `textContent`; persistent polite and assertive live regions; no `role="dialog"`; a limit option with
  default 3; no swipe and no F6 shortcut (D-05).
- **Not tested today**, to add as criteria: a normal toast closes after its timeout, the limit, the close button of a
  normal toast, where focus goes when a toast closes.

### Tokens, themes, palettes

- **Exports**: `retroPalettes`, `RetroPalette`, `ColorMode`. Already framework-free.
- **Stories**: `Palettes` checks 24 contrast pairs in 10 retro combinations and that palettes differ; `Themes` checks
  two theme scopes stay independent.
- **Native target**: unchanged CSS and data. Native top-layer elements inherit tokens from their DOM ancestors, so a
  dialog placed inside a themed subtree takes that theme. The README's "theme on `<html>`" advice stays valid.
- **Not tested today**, to add as criteria: the contrast pairs in the default theme.

### Crosscuts

- `src/window-chrome/`: CSS stays; `CloseGlyph.tsx` becomes a documented inline SVG in the markup contract.
- `src/class-name/withBaseClass.ts`: exists only to merge React `className` props, including Base UI's state-function
  form. It goes with the React implementation at cutover.

## 3. Base UI state hooks in the CSS

Each row gives the native replacement of a hook and the issue that implements it. Replacements express state only
through native and ARIA state (D-01). Until cutover, the shared CSS serves both markups by the convention in
[`AGENTS.md`](../../AGENTS.md) "Rules for this package".

| Hook | Rule sites | Rendered by Base UI 1.9.0 (UI-003 capture) | Native replacement | Issue |
|---|---|---|---|---|
| `[data-disabled]` | button, select trigger and item, menu item, slider control | Button and select trigger: beside `disabled`. A `<label>` button, select item, menu item and toolbar item: beside `aria-disabled="true"`, without `disabled`. Slider: on every part. | `:disabled` on `<button>`, `<select>` and `<input type="range">`. `[aria-disabled="true"]` on an element without a `disabled` attribute or one that stays focusable: a `<label>` or `<a>` button, a menu item, an option, a toolbar item. | UI-015 (button), UI-026 (slider), UI-032.1 (menu item), UI-035.1 (custom select trigger and option), UI-035.2 (native select), UI-038 (toolbar item) |
| `[data-pressed]` | toggle (3) | On a pressed toggle, with `aria-pressed="true"`. Also on a select or menu trigger while its popup is open; no rule targets it there. | `[aria-pressed="true"]`. `toggle.css` already pairs it with `[data-pressed]`. | UI-017; ToggleGroup (UI-037) and Toolbar (UI-038) toggles use the same rules |
| `[data-highlighted]` | menu item, select item | On the item or option that has DOM focus and `tabindex="0"`, including the option that a select opened by a click focuses. Neither popup uses `aria-activedescendant`. Base UI also focuses the item under the pointer (`highlightItemOnHover`, default `true`); the capture does not hover items. | `:focus`: the controller moves DOM focus to the highlighted item, as Base UI does. `:focus-visible` does not fit: an item that a script focuses after a click or a hover does not match it (checked in Chromium). | UI-032.1, UI-035.1 |
| `[data-placeholder]` | select value | On the trigger and its value while nothing is selected. | Native select: `:has(option:checked[value=""])` on the `<select>`. Custom select: no option has `aria-selected="true"`, matched with `:not(:has(…))` on an element that contains the trigger and the listbox; the listbox stays in the DOM while it is closed. | UI-035.2 (native select), UI-035.1 (custom select) |
| `[data-orientation]` | separator, toolbar | On separator, toolbar and its items, toggle group, menu separator, slider parts and scroll-area scrollbar. Separator and toolbar also carry `aria-orientation`. | `[aria-orientation="vertical"]`. Horizontal is the implicit orientation of `<hr>` and of `role="toolbar"`, so a horizontal rule matches `:not([aria-orientation="vertical"])`. | UI-020 (separator), UI-038 (toolbar) |
| `[data-starting-style]`, `[data-ending-style]` | dialog, alert dialog, sheet (×2), menu, select popup, tooltip, toast, backdrop | On every rule site, only while the element enters or leaves. A leaving popup also gets `data-closed`. | Entry: `@starting-style` on the open state, `[open]` of a `<dialog>` and `:popover-open` of a popover. Exit: `transition-behavior: allow-discrete`, with `overlay` for a top-layer element, where the browser supports it (D-05). A toast is not in the top layer: it enters with `@starting-style`; to close it, the manager sets `hidden` and removes the toast when the transition ends. | UI-016 (dialog, backdrop), UI-030, UI-031, UI-032.1 (menu), UI-033 (tooltip), UI-035.1 (select popup), UI-039.1 (toast) |
| `[data-hovering]`, `[data-scrolling]` | scroll-area scrollbar | `data-hovering` on the scrollbar while the pointer is in the scroll area. `data-scrolling` on root, viewport, scrollbar and thumb until 500 ms after the last scroll. | none: native scrollbars (D-05) | UI-025 |
| `[data-swiping]` | toast | Not captured: the capture does not swipe. Base UI 1.9.0 documents it. | none: no swipe (D-05) | UI-039.1 |
| `[data-limited]` | toast | On each toast beyond the newest three, with `inert`. | `hidden`, which the manager sets on each toast over the limit (D-05). Like `inert`, it also takes the toast out of the focus order and the accessibility tree. | UI-039.1 |
| `[data-type="error"]` | toast | On the toast and on its title, description and close button. | keep: a configuration attribute (D-01), which the toast manager sets from the `type` option | UI-039.1 |
| `--available-height`, `--anchor-width`, `--transform-origin` | menu, select popup, tooltip | Inline on the menu, select and tooltip positioners, with `--available-width` and `--anchor-height`. | set inline by the positioning module | UI-029; used by UI-032.1, UI-033, UI-035.1 |
| `--toast-swipe-movement-x/y` | toast | Inline on every toast, `0px` at rest. | none: no swipe (D-05) | UI-039.1 |
| `.ui-chrome-backdrop` element | dialog, alert dialog, sheet | Rendered beside a second, unstyled Base UI backdrop. | `::backdrop` of the modal `<dialog>` | UI-016; UI-030 and UI-031 reuse it |
| `.ui-*-positioner` elements | menu, select, tooltip | Rendered as the popup's parent. | none: the popover element is positioned itself | UI-029; UI-032.1, UI-033, UI-035.1 |
| `:has(:focus-visible)` on `.ui-slider-thumb` | slider | The focusable element is the visually hidden `<input type="range">` inside the thumb. | `.ui-slider:focus-visible` | UI-026 |
| `.ui-menu-radio-dot`, `.ui-select-indicator` elements | none: Base UI mounts them only when needed | The radio dot only inside the menu item with `aria-checked="true"`; the check mark only inside the option with `aria-selected="true"`. | Always in the markup, and shown only inside an item with `[aria-checked="true"]` or an option with `[aria-selected="true"]` | UI-032.2 (menu), UI-035.1 (select) |

Wrapper-set attributes keep working: `data-variant`, `data-size`, `data-tone`, `data-side`, `data-type`.

## 4. Existing criteria and the boundary change

| Story | Criterion kind | Port |
|---|---|---|
| Button `Secondary`, `Disabled` | Callback (`onClick` called once / not called) | Restate as native `click` reaching a listener once / not at all |
| Input `WithLabel`, Label, Textarea | DOM | Given changes only |
| Input `ForwardsRef` | React-only | Retired (D-05): the native element is the input |
| Text `Sizes`, Overline `AsSectionHeading` | DOM, computed style | Given changes only |
| Separator, Badge, ScrollArea, Slider `Disabled`, variant stories | Render + a11y | Given changes only |
| Window `Default` / `Closable` | DOM / callback | Given / restate close as a click on the close button |
| DockedPanel `Left`, `Closes…`, `EscapeInPopup…` | DOM + callback | Restate `onClose` as the close request event |
| Dialog `OpensAndCloses`, Sheet `OpensAndCloses` | DOM | Given changes only |
| AlertDialog `CancelAndConfirm` | Callback | Restate as `returnValue`/confirm event |
| DropdownMenu stories | DOM + callback | Restate `onAdd`/`onValueChange` as events |
| Select stories | DOM | Given changes only |
| Slider `KeyboardStep` | DOM attribute | Assert value, not `aria-valuenow` (change) |
| Toggle `Ghost` | DOM + callback | Restate `onPressedChange` as the change event |
| ToggleGroup `SingleSelection`, Toolbar `ArrowKeys…`, Tooltip `ShowsOnHoverAndFocus` | DOM | Given changes only |
| Toast `ShowsAndCloses` | DOM role `dialog` | Role changes (change) |
| Toast `ErrorStaysUntilClosed` | DOM | Given changes only |
| Palettes, Themes | Computed style | Given changes only |

Each row is ported under the behavioral-verification change process; [`discovery.md`](discovery.md) section 2 states
why.
