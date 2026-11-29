# Native migration: component parity matrix

Inventory at `93f3107` (0.7.0). Sources: `src/index.ts`, every component's `.tsx`, `.css` and story, Base UI 1.9.0
as installed, and roach `main` at `c28dfdd` (the only consumer). Base UI behavior marked *(DOM capture)* is inferred
from Base UI's documented behavior and must be confirmed by UI-003's rendered-DOM capture before UI-012 freezes the
selector map. Issue keys (`UI-xxx`) map to issue numbers in [#31](https://github.com/throw-if-null/ui/issues/31).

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
- **Base UI provides**: `<button type="button">`, `data-disabled`, `focusableWhenDisabled`, `nativeButton={false}`
  for non-button elements (role, tabindex, key handling *(DOM capture)*).
- **CSS hooks**: `data-variant`, `data-size` (set by the wrapper), `[data-disabled]` (Base UI), `:hover`, `:active`,
  `:focus-visible`. No attribute means `secondary` and `md` already.
- **Stories**: `Secondary` click calls once; `Disabled` click does not call; variant and size stories render and
  pass a11y; `IconOnly` named by `aria-label`.
- **roach**: every variant and size, `type="submit"`, `disabled`, `aria-expanded`, and
  `<Button nativeButton={false} render={<label />} disabled>` around a hidden file input.
- **Native target**: `<button class="ui-button" data-variant data-size type>`. Disabled look from `:disabled` and from
  `[aria-disabled="true"]` for a `<label>` or `<a>`. No JS.

### Input, InputGroup

- **Exports**: `Input`, `InputGroup`; types `InputProps`, `InputGroupProps`.
- **Base UI provides**: `<input>` with Field integration attributes (unused by CSS).
- **CSS hooks**: `:disabled`, `:focus-visible`, `::placeholder`, `.ui-input-group:focus-within`.
- **Stories**: label association and typing; `ForwardsRef` (a React `ref` reaches the input).
- **roach**: `type` text/number/url, `min`, `step`, `readOnly`, `autoFocus`, `ref`, controlled `value`, key handlers.
- **Native target**: `<input class="ui-input">`; `<div class="ui-input-group"><span class="ui-input-group-icon"
  aria-hidden="true">…</span><input class="ui-input"></div>`. No JS.

### Label, Textarea, Badge, Text, Overline

Plain elements with classes today; the wrappers add `data-variant` (Badge), `data-size`/`data-tone` (Text), and the
element choice (`as`). Native targets are the same elements and attributes. Stories: Label and Textarea association,
Text tag and zero margin, Overline heading role and `text-transform`. `Textarea` uses `field-sizing: content`, which
some browsers lack; the fallback is the fixed `min-height` and vertical resize.

### Separator

- **Base UI provides**: `<div role="separator" aria-orientation data-orientation>` *(DOM capture)*.
- **CSS hooks**: `[data-orientation="horizontal"|"vertical"]`.
- **Native target**: `<hr class="ui-separator">` (horizontal) and `<hr class="ui-separator"
  aria-orientation="vertical">`; CSS keys on `aria-orientation` and resets `<hr>` margins. Visual check of roach's
  `groupSeparator` override.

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

### ScrollArea

- **Base UI provides**: Root, Viewport, Scrollbar, Thumb; overlay scrollbar visible while hovering or scrolling;
  thumb geometry; `data-hovering`, `data-scrolling`.
- **Stories**: `LongList` renders and passes a11y (no play function).
- **Native target**: `<div class="ui-scroll-area" tabindex="0">` with `overflow: auto`, `overscroll-behavior: contain`,
  `scrollbar-width: thin`, `scrollbar-color` from tokens. The always-visible thin scrollbar differs from today's overlay
  scrollbar; D-05 accepts the difference, subject to the UI-025 screenshot review.

### Dialog

- **Exports**: `Dialog`, `DialogTrigger`, `DialogClose`, `DialogContent` (`showCloseButton`, `closeLabel`),
  `DialogHeader`, `DialogTitle`, `DialogDescription`, `DialogFooter`, and their 8 props types.
- **Base UI provides**: portal to `<body>`, backdrop element, modal focus trap, initial focus, focus return,
  outside-click and Escape dismissal, page scroll lock, `aria-labelledby`/`aria-describedby` wiring, mount until the
  exit transition ends (`data-starting-style`/`data-ending-style`), nested dialogs.
- **Stories**: named dialog with description; close button color equals title color; close button and Escape close.
- **roach**: always controlled (`open`, `onOpenChange`), content and footer `className`.
- **Native target**: `<dialog class="ui-chrome ui-dialog" aria-labelledby aria-describedby>` opened with
  `showModal()`, `::backdrop` with `--ui-color-overlay`, close button in `<form method="dialog">`. Page scroll lock in
  CSS with `:root:has(dialog:modal)`. A small controller only for outside-click dismissal; exit transitions run in
  CSS where the browser supports them (D-05). Not tested today, to add as criteria: initial focus, focus return,
  outside click, nested dialogs.

### AlertDialog

- **Exports**: 9 components and 8 types. `AlertDialogAction` (default `primary`) runs `onClick` then closes;
  `AlertDialogCancel` (default `secondary`) closes; no close button; no outside-click dismissal *(DOM capture)*.
- **Stories**: Cancel does not call the action; Delete calls it once; both close.
- **roach**: controlled, `AlertDialogTrigger render={<Button variant="danger" …/>}`, Action `onClick` deletes.
- **Native target**: `<dialog role="alertdialog" class="ui-chrome ui-alert-dialog">` with a `<form method="dialog">`
  whose buttons carry `value="cancel"` and `value="confirm"`. The consumer acts on `close` when `returnValue` is
  `confirm`. No JS beyond opening it.

### Sheet

As Dialog, with `side` (`right` default) and slide transitions. roach: two controlled sheets, `showCloseButton={false}`,
`aria-label` on the content. Native target: `<dialog class="ui-chrome ui-sheet" data-side>`.

### DropdownMenu

- **Exports**: 7 components and 7 types. `DropdownMenuContent` defaults `side="bottom"`, `align="start"`,
  `sideOffset={6}`; `DropdownMenuRadioItem` closes on select by default (`closeOnClick={false}` keeps it open).
- **Base UI provides**: trigger `aria-haspopup="menu"`/`aria-expanded`, positioning with collision handling,
  `role="menu"`, `menuitem`, `menuitemradio` with `aria-checked`, focus moves into the menu, arrow keys, Home/End,
  typeahead, Escape and outside click close and return focus, `data-highlighted`, `data-disabled`, transitions.
- **Stories**: radio item selects, closes, and the menu reopens; action item runs once and closes.
- **roach**: one menu: controlled radio group, separator, one action item, ghost `sm` trigger.
- **Native target**: trigger `<button aria-haspopup="menu" aria-expanded>` and `<div popover role="menu">`; the popover
  gives light dismissal and top-layer stacking; a controller adds APG keyboard and focus, radio state and its
  event, close-on-activate, and positioning (UI-029).

### Select

- **Exports**: `Select`, `SelectTrigger` (`showIcon`), `SelectValue`, `SelectContent` (`side`, `align`, offsets,
  `alignItemWithTrigger` default `false`), `SelectItem`, `SelectSeparator`, and 6 types; `SelectProps<Value>` is
  generic over the value type.
- **Base UI provides**: `role="combobox"` trigger and `role="listbox"` popup, `items` map for the displayed label,
  placeholder state (`data-placeholder`), keyboard and typeahead, selection indicator, hidden input for forms,
  positioning with `--anchor-width`/`--available-height`, transitions.
- **Stories**: shows the label, not the value; choosing closes and updates the label; no-chevron trigger works;
  (DockedPanel) Escape closes only the popup.
- **roach**: 3 controlled selects, string values, `items`, `align="end"`, `showIcon={false}`, swatch content in the
  trigger and in items.
- **Native target**: two tiers. A styled native `<select class="ui-select">` for plain text options (CSS only,
  native forms). A custom APG select-only combobox for rich options, with a hidden input when it has a `name`.
  Values become strings: the generic `Value` type has no HTML equivalent.

### Slider

- **Exports**: `Slider` (`thumbLabel`; one thumb per value), `SliderProps`.
- **Base UI provides**: track, indicator, thumbs with hidden range inputs *(DOM capture)*, keyboard, pointer drag,
  multi-thumb ordering, `data-disabled`.
- **Stories**: ArrowRight raises the value by one (asserts the `aria-valuenow` attribute); disabled renders.
- **roach**: one slider, `min`/`max`/`step`, `value={[n]}`, `thumbLabel`.
- **Native target**: `<input type="range" class="ui-slider" aria-label>`. Firefox styles the filled part with
  `::-moz-range-progress`; Chromium and WebKit need a `--ui-slider-fill` custom property that a small controller sets
  (CSSOM writes are allowed under a strict CSP). A native range has no `aria-valuenow` attribute.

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

### ToggleGroup

- **Exports**: `ToggleGroup`, `ToggleGroupProps` (`value`/`defaultValue` arrays, `onValueChange`, `multiple`,
  `disabled`, `orientation`).
- **Base UI provides**: `role="group"`, at-most-one selection unless `multiple`, roving focus with arrow keys
  *(DOM capture)*, disabled group.
- **Stories**: pressing one releases the previously pressed one.
- **roach**: five groups, all single-selection, one allowing an empty value, one `disabled`.
- **Native target**: `<div role="group" class="ui-toggle-group" aria-label>`; one group controller owns its toggles'
  `aria-pressed` (no per-toggle controllers inside a group).

### Toolbar

- **Exports**: `Toolbar`, `ToolbarButton`, and 2 types.
- **Base UI provides**: `role="toolbar"`, `aria-orientation`, `data-orientation`, roving tabindex, disabled items stay
  focusable *(DOM capture)*.
- **Stories**: named toolbar; toggles keep their own state; ArrowRight/ArrowLeft move focus; hover shows a tooltip.
- **roach**: map tools and zoom. Each map tool is
  `TooltipTrigger render={<ToolbarButton render={<Toggle …/>} />}`; zoom uses ghost buttons, some `disabled`.
- **Native target**: `<div role="toolbar" class="ui-chrome ui-toolbar" aria-label aria-orientation>`; a controller owns
  `tabindex` only. Toggle owns `aria-pressed`; tooltip owns `aria-describedby`. Disjoint attributes let the three
  behaviors share one `<button>`.

### Tooltip

- **Exports**: `TooltipProvider` (shared `delay`), `Tooltip`, `TooltipTrigger` (`render` required),
  `TooltipContent` (`side="top"`, `align="center"`, `sideOffset={6}`), and 4 types.
- **Base UI provides**: opens on hover after the delay and on focus, closes on leave, blur and Escape, hoverable popup,
  positioning, transitions.
- **Stories**: exactly one button; hover shows, unhover removes; Tab focus shows.
- **roach**: app-wide `TooltipProvider delay={0}`; tooltips on toolbar toggles and buttons.
- **Native target**: `<div role="tooltip" popover="manual" class="ui-tooltip">` and `aria-describedby` on the trigger;
  a controller handles hover/focus timing, Escape, hover persistence (WCAG 1.4.13) and positioning. A shared delay
  becomes a caller-created group object, not module state.

### Toast

- **Exports**: `ToastProvider`, `createToastManager`, `ToastManager`, `ToastProviderProps`.
- **Base UI provides**: manager with `add`/`close`/`update`/`promise`, timers (default timeout), limit 3
  (`data-limited`), swipe dismissal (`data-swiping`, `--toast-swipe-movement-*`), `role="dialog"` toasts, a hidden
  `role="alert"` copy for `priority: 'high'`, F6 viewport focus, `data-type`, transitions.
- **Stories**: a toast is a named dialog with a description; an error is announced through an alert containing title
  and description and stays until closed.
- **roach**: one module-level manager, `add({ title, description, type: 'error', priority: 'high', timeout: 0 })`
  only, two providers.
- **Native target**: `createToastManager({ viewport })` returning an instance with `add`, `close` and `destroy`; text
  set with `textContent`; persistent polite and assertive live regions; no `role="dialog"`; a limit option with
  default 3; no swipe and no F6 shortcut (D-05).

### Tokens, themes, palettes

- **Exports**: `retroPalettes`, `RetroPalette`, `ColorMode`. Already framework-free.
- **Stories**: `Palettes` checks 27 contrast pairs in 10 retro combinations and that palettes differ; `Themes` checks
  two theme scopes stay independent.
- **Native target**: unchanged CSS and data. Native top-layer elements inherit tokens from their DOM ancestors, so a
  dialog placed inside a themed subtree takes that theme. The README's "theme on `<html>`" advice stays valid.

### Crosscuts

- `src/window-chrome/`: CSS stays; `CloseGlyph.tsx` becomes a documented inline SVG in the markup contract.
- `src/class-name/withBaseClass.ts`: exists only to merge React `className` props, including Base UI's state-function
  form. It goes with the React implementation at cutover.

## 3. Base UI state hooks in the CSS

| Hook | Rule sites | Native replacement to confirm in UI-012 |
|---|---|---|
| `[data-disabled]` | button, select trigger and item, menu item, slider control | `:disabled`; `[aria-disabled="true"]` for non-button and composite items |
| `[data-pressed]` | toggle (3) | `[aria-pressed="true"]` |
| `[data-highlighted]` | menu item, select item | `:focus-visible` for roving-focus items; `[data-ui-active]` or `aria-selected`-driven class for active-descendant listbox |
| `[data-placeholder]` | select value | controller-owned attribute on the custom trigger; `:has(option:checked[value=""])` for native select |
| `[data-orientation]` | separator, toolbar | `[aria-orientation]` |
| `[data-starting-style]`, `[data-ending-style]` | dialog, alert dialog, sheet (×2), menu, select popup, tooltip, toast, backdrop | `@starting-style` plus `[open]`/`:popover-open`; exit transitions where `overlay` is supported |
| `[data-hovering]`, `[data-scrolling]` | scroll-area scrollbar | none: native scrollbars (D-05) |
| `[data-swiping]` | toast | none: no swipe (D-05) |
| `[data-limited]` | toast | a controller-owned state for toasts over the limit (D-05) |
| `[data-type="error"]` | toast | keep: the toast controller sets `data-type` |
| `--available-height`, `--anchor-width`, `--transform-origin` | menu, select popup, tooltip | set by the positioning module (UI-029) |
| `--toast-swipe-movement-x/y` | toast | none: no swipe (D-05) |
| `.ui-chrome-backdrop` element | dialog, alert dialog, sheet | `::backdrop` |
| `.ui-*-positioner` elements | menu, select, tooltip | none: the popover element is positioned itself |
| `:has(:focus-visible)` on `.ui-slider-thumb` | slider | `.ui-slider:focus-visible` |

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
