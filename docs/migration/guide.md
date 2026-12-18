# Migrating from 0.7 to the native API

1.0.0 replaces the React API with native HTML, CSS and small controllers (D-03). This guide maps
every 0.7 export to its replacement and shows the patterns roach uses. Each component's page in
the native Storybook (`.storybook-native/<Component>.mdx`) documents its markup, attributes,
keyboard, no-JS behavior, controller and browser caveats in full.

- The stylesheet is the same subpath: `@throw-if-null/ui/styles.css`.
- The package root exports every controller; `./components/<family>` loads one family's module graph.
- The React line stays installable as 0.7.x from the `legacy` dist-tag. It gets no new features.
- The `ui-*` classes and configuration attributes each component page documents are the public
  contract — rely on those. Undocumented selectors carry the `ui-__` marker and may change in any
  release ([D-38](../decisions/D-38-public-classes-and-the-private-marker.md)).

## What stays

The stylesheet, the cascade layer `ui`, the root styling, the palette and mode attributes
(`data-palette`, `data-mode`), the semantic tokens, and the `retroPalettes` export. The `data-theme`
attribute of 1.x is gone: retro is the only theme
([D-39](../decisions/D-39-retro-is-the-only-theme.md)). Consumers that set `data-theme="retro"`
drop the attribute; `[data-theme="default"]` restores nothing — a subtree scopes color with
`data-palette` and `data-mode` instead.

## Export map

Every 0.7 export, by family. `Controller` names a function of the native entry. A type marked
*removed* has no native equivalent: it described Base UI's prop surface, which D-03 and D-05 remove.
The native controller types (`ToggleHandle`, `SelectOptions`, …) are exported in their place.

### AlertDialog

| 0.7 export | Native replacement |
|---|---|
| `AlertDialog` | `<dialog role="alertdialog" class="ui-chrome ui-alert-dialog">` + `createAlertDialog` |
| `AlertDialogTrigger` | `<button class="ui-button" commandfor="<dialog id>" command="show-modal">` |
| `AlertDialogContent` | The `<dialog>` element itself |
| `AlertDialogHeader` | `<div class="ui-chrome-titlebar ui-alert-dialog-header">` |
| `AlertDialogTitle` | `<h2 class="ui-chrome-title" id="…">`, named by `aria-labelledby` |
| `AlertDialogDescription` | `<p class="ui-alert-dialog-description" id="…">`, named by `aria-describedby` |
| `AlertDialogFooter` | `<div class="ui-alert-dialog-footer">` inside `<form method="dialog">` |
| `AlertDialogCancel` | `<button class="ui-button" data-variant="secondary" value="cancel">` |
| `AlertDialogAction` | `<button class="ui-button" data-variant="danger" value="confirm">`, acted on in a `close` listener |
| Types: `AlertDialogProps`, `AlertDialogButtonProps`, `AlertDialogContentProps`, `AlertDialogDescriptionProps`, `AlertDialogFooterProps`, `AlertDialogHeaderProps`, `AlertDialogTitleProps`, `AlertDialogTriggerProps` | Removed; see [AlertDialog](https://github.com/throw-if-null/ui/blob/main/.storybook-native/AlertDialog.mdx) |

### Badge

| 0.7 export | Native replacement |
|---|---|
| `Badge` | `<span class="ui-badge">`; `data-variant="accent"` for the accent variant |
| Types: `BadgeProps`, `BadgeVariant` | Removed; the variant is the `data-variant` attribute |

### Button

| 0.7 export | Native replacement |
|---|---|
| `Button` | `<button class="ui-button" data-variant data-size>`; a link is `<a class="ui-button">` |
| Types: `ButtonProps`, `ButtonSize`, `ButtonVariant` | Removed; size and variant are attributes |

### Dialog

| 0.7 export | Native replacement |
|---|---|
| `Dialog` | `<dialog class="ui-chrome ui-dialog">` + `createDialog` |
| `DialogTrigger` | `<button class="ui-button" commandfor="<dialog id>" command="show-modal">` |
| `DialogContent` | The `<dialog>` element itself |
| `DialogHeader` | `<div class="ui-chrome-titlebar ui-dialog-header">` |
| `DialogTitle` | `<h2 class="ui-chrome-title" id="…">` |
| `DialogDescription` | `<p class="ui-dialog-description" id="…">` |
| `DialogFooter` | `<div class="ui-dialog-footer">` |
| `DialogClose` | `<button class="ui-button">` inside `<form method="dialog">` |
| Types: `DialogProps`, `DialogCloseProps`, `DialogContentProps`, `DialogDescriptionProps`, `DialogFooterProps`, `DialogHeaderProps`, `DialogTitleProps`, `DialogTriggerProps` | Removed; see [Dialog](https://github.com/throw-if-null/ui/blob/main/.storybook-native/Dialog.mdx) |

### DockedPanel

| 0.7 export | Native replacement |
|---|---|
| `DockedPanel` | `<section class="ui-chrome ui-docked-panel" data-side>` + `createDockedPanel` |
| Types: `DockedPanelProps`, `DockedPanelSide` | Removed; the side is `data-side` |

### DropdownMenu

| 0.7 export | Native replacement |
|---|---|
| `DropdownMenu` | Trigger + `<div popover class="ui-chrome ui-menu" role="menu">` + `createDropdownMenu` |
| `DropdownMenuTrigger` | `<button aria-haspopup="menu" popovertarget="<menu id>">` |
| `DropdownMenuContent` | The menu `<div popover>` |
| `DropdownMenuItem` | `<button class="ui-menu-item" role="menuitem">` |
| `DropdownMenuRadioGroup` | `<div role="group">` |
| `DropdownMenuRadioItem` | `<button class="ui-menu-item" role="menuitemradio" aria-checked value>` |
| `DropdownMenuSeparator` | `<div class="ui-menu-separator" role="separator">` |
| Types: `DropdownMenuProps`, `DropdownMenuContentProps`, `DropdownMenuItemProps`, `DropdownMenuRadioGroupProps`, `DropdownMenuRadioItemProps`, `DropdownMenuSeparatorProps`, `DropdownMenuTriggerProps` | Removed; the handle and change detail are `DropdownMenuHandle` and `DropdownMenuChangeDetail` |

### Input and Label

| 0.7 export | Native replacement |
|---|---|
| `Input` | `<input class="ui-input">` |
| `InputGroup` | `<div class="ui-input-group">` with an icon span and one input |
| `Label` | `<label class="ui-label">` |
| Types: `InputProps`, `InputGroupProps`, `LabelProps` | Removed |

### Overline, Text, Separator

| 0.7 export | Native replacement |
|---|---|
| `Overline` | `<p class="ui-overline">` or a heading |
| `Text` | `<p class="ui-text" data-size data-tone>` |
| `Separator` | `<hr class="ui-separator">`; `aria-orientation="vertical"` for vertical |
| Types: `OverlineProps`, `TextProps`, `TextSize`, `TextTone`, `SeparatorProps` | Removed; size and tone are attributes |

### ScrollArea and Slider

| 0.7 export | Native replacement |
|---|---|
| `ScrollArea` | `<div class="ui-scroll-area" tabindex="0">` with a bounded height |
| `Slider` | `<input class="ui-slider" type="range">`, with `createSlider` for the live filled track |
| Types: `ScrollAreaProps`, `SliderProps` | Removed |

### Select

| 0.7 export | Native replacement |
|---|---|
| `Select` | `.ui-select-root` markup + `createSelect` |
| `SelectTrigger` | `<button class="ui-select-trigger" role="combobox" aria-haspopup="listbox" aria-controls="<listbox id>" popovertarget="<popup id>">` |
| `SelectValue` | `<span class="ui-select-value">`, kept at the selected option's label by the controller |
| `SelectContent` | `<div popover class="ui-chrome ui-select-popup">` holding `<div role="listbox">` |
| `SelectItem` | `<div class="ui-select-item" role="option" aria-selected data-value>` |
| `SelectSeparator` | `<div class="ui-select-separator" role="presentation">` |
| Types: `SelectProps`, `SelectContentProps`, `SelectItemProps`, `SelectSeparatorProps`, `SelectTriggerProps`, `SelectValueProps` | Removed; the handle, options and change detail are `SelectHandle`, `SelectOptions`, `SelectPlacement` and `SelectChangeDetail` |

### Sheet

| 0.7 export | Native replacement |
|---|---|
| `Sheet` | `<dialog class="ui-chrome ui-sheet" data-side>` + `createSheet` |
| `SheetTrigger` | `<button class="ui-button" commandfor="<sheet id>" command="show-modal">` |
| `SheetContent` | The `<dialog>` element itself |
| `SheetHeader` | `<div class="ui-chrome-titlebar ui-sheet-header">` |
| `SheetTitle` | `<h2 class="ui-chrome-title" id="…">` |
| `SheetDescription` | `<p class="ui-sheet-description" id="…">` |
| `SheetFooter` | `<div class="ui-sheet-footer">` |
| `SheetClose` | `<button class="ui-button">` inside `<form method="dialog">` |
| Types: `SheetProps`, `SheetCloseProps`, `SheetContentProps`, `SheetDescriptionProps`, `SheetFooterProps`, `SheetHeaderProps`, `SheetSide`, `SheetTitleProps`, `SheetTriggerProps` | Removed; the side is `data-side` and the options are `SheetOptions` |

### Textarea

| 0.7 export | Native replacement |
|---|---|
| `Textarea` | `<textarea class="ui-textarea">` |
| Types: `TextareaProps` | Removed |

### Toggle and ToggleGroup

| 0.7 export | Native replacement |
|---|---|
| `Toggle` | `<button class="ui-button ui-toggle" aria-pressed>` + `createToggle` |
| `ToggleGroup` | `<div role="group" class="ui-toggle-group">` + `createToggleGroup` |
| Types: `ToggleProps`, `ToggleGroupProps` | Removed; the handles and change details are `ToggleHandle`, `ToggleChangeDetail`, `ToggleGroupHandle`, `ToggleGroupChangeDetail` and `ToggleGroupOptions` |

### Toast

| 0.7 export | Native replacement |
|---|---|
| `ToastProvider` | `createToastManager({ viewport })`; the manager owns the viewport when none is given |
| `createToastManager` | The same name, now the native manager: `add`, `close`, `viewport`, `destroy` |
| Types: `ToastManager`, `ToastProviderProps` | Replaced by `ToastManagerHandle`, `ToastManagerOptions`, `ToastOptions` and `ToastRef` |

### Toolbar

| 0.7 export | Native replacement |
|---|---|
| `Toolbar` | `<div role="toolbar" class="ui-chrome ui-toolbar" aria-label aria-orientation>` + `createToolbar` |
| `ToolbarButton` | A `<button>` item inside the toolbar |
| Types: `ToolbarProps`, `ToolbarButtonProps` | Removed; options are `ToolbarOptions` and the handle is `ToolbarHandle` |

### Tooltip

| 0.7 export | Native replacement |
|---|---|
| `Tooltip` | Trigger + `<div popover="manual" class="ui-tooltip" role="tooltip">` + `createTooltip` |
| `TooltipTrigger` | `<button aria-describedby="<tooltip id>">` |
| `TooltipContent` | The tooltip `<div>` |
| `TooltipProvider` | `createTooltipGroup({ delay, closeDelay })` |
| Types: `TooltipProps`, `TooltipContentProps`, `TooltipProviderProps`, `TooltipTriggerProps` | Removed; the group, handle, options and placement are `TooltipGroup`, `TooltipGroupOptions`, `TooltipHandle`, `TooltipOptions` and `TooltipPlacement` |

### Window and theme

| 0.7 export | Native replacement |
|---|---|
| `Window` | `<section class="ui-chrome ui-window" aria-labelledby>` with the title bar and body |
| `retroPalettes` | Unchanged |
| Types: `WindowProps`, `ColorMode`, `RetroPalette` | `WindowProps` removed; `ColorMode` and `RetroPalette` unchanged |

## Patterns in roach

The examples come from roach at `c28dfdd`, the only consumer.

### Controlled dialogs and sheets

roach controls the add-item dialog and the mobile sheet with `open`/`onOpenChange`
(`src/features/pins/PinForm.tsx`, `src/app/SidePanel.tsx`).

```tsx
<Dialog open={open} onOpenChange={open => { if (!open) handleCancel() }}>
  <DialogContent>…</DialogContent>
</Dialog>
<Sheet open={open} onOpenChange={open => { if (!open) onClose() }}>
  <SheetContent side="left">…</SheetContent>
</Sheet>
```

The native dialog is the state. `showModal()` and `close()` replace the controlled prop, and the
`close` event replaces `onOpenChange(false)`:

```html
<dialog class="ui-chrome ui-dialog" id="add-item" aria-labelledby="add-item-title">…</dialog>
<dialog class="ui-chrome ui-sheet" data-side="left" id="areas-sheet" aria-labelledby="areas-title">…</dialog>
```

```js
const addItem = document.getElementById('add-item')
const addItemHandle = createDialog(addItem)
addItem.addEventListener('close', () => {
  if (addItem.returnValue !== 'save') handleCancel()
})
// open: addItem.showModal()
// cancel or saved: addItem.close()

const sheet = document.getElementById('areas-sheet')
const sheetHandle = createSheet(sheet)
sheet.addEventListener('close', () => onClose())
// open: sheet.showModal()
```

`commandfor` and `command="show-modal"` on a trigger button open the dialog too, where the browser
supports invoker commands.

### `render` triggers

roach renders a `Button` as the trigger of an AlertDialog, a Tooltip and a DropdownMenu
(`PinDetail.tsx`, `PinPhotos.tsx`, `SidebarFooter.tsx`, `CountrySelect.tsx`):

```tsx
<AlertDialogTrigger render={<Button variant="danger" size="sm" />}>Delete</AlertDialogTrigger>
<TooltipTrigger render={<Button size="icon" aria-label="Settings" />}>…</TooltipTrigger>
<DropdownMenuTrigger render={<Button variant="ghost" size="sm" />}>Sweden</DropdownMenuTrigger>
```

In native markup the trigger is the button, with the attributes its role needs:

```html
<button type="button" class="ui-button" data-variant="danger" data-size="sm"
        commandfor="delete-item" command="show-modal">Delete</button>
<button type="button" class="ui-button" data-size="icon" aria-label="Settings"
        aria-describedby="settings-tip">…</button>
<button type="button" class="ui-button" data-variant="ghost" data-size="sm"
        popovertarget="country-menu" aria-haspopup="menu">Sweden</button>
```

There is no `render` prop: the element you write is the element the controller finds.

### `nativeButton` labels

roach wraps a file input in a Button rendered as a `<label>` (`PinPhotos.tsx`,
`SettingsPanel.tsx`):

```tsx
<Button nativeButton={false} render={<label />} variant="ghost" size="sm" disabled={adding !== null}>
  Add photos
  <input type="file" accept="image/*" hidden />
</Button>
```

Native Button supports that markup without a prop. The label is the button, and the input is its
direct child, hidden visually and kept focusable:

```html
<label class="ui-button" data-variant="ghost" data-size="sm">
  Add photos
  <input type="file" accept="image/*">
</label>
```

Add `aria-disabled="true"` to the label and `disabled` to the input while adding is in progress.

### Toolbar, Tooltip and Toggle composition

roach composes all three on one button (`src/app/MapControls.tsx`, `src/features/pins/ZoomablePhoto.tsx`):

```tsx
<Toolbar aria-label="Map tools">
  <Tooltip>
    <TooltipTrigger render={<ToolbarButton render={<Toggle size="icon" aria-label="Place pin" pressed={isPinMode} onPressedChange={onTogglePinMode} />} />}>
      <MapPin />
    </TooltipTrigger>
    <TooltipContent>Place pin (P)</TooltipContent>
  </Tooltip>
</Toolbar>
```

```html
<div role="toolbar" class="ui-chrome ui-toolbar" id="map-tools" aria-label="Map tools" aria-orientation="horizontal">
  <button type="button" class="ui-button ui-toggle" data-variant="ghost" data-size="icon"
          aria-label="Place pin" aria-pressed="false" aria-describedby="place-pin-tip">…</button>
</div>
<div id="place-pin-tip" popover="manual" class="ui-tooltip" role="tooltip">Place pin (P)</div>
```

```js
for (const button of document.querySelectorAll('#map-tools button.ui-toggle')) createToggle(button)
const group = createTooltipGroup({ delay: 0 })
for (const button of document.querySelectorAll('#map-tools button[aria-describedby]')) createTooltip(button, { group })
createToolbar(document.getElementById('map-tools'))

document.getElementById('place-pin').addEventListener('ui:toggle-change', event => onTogglePinMode(event.detail.pressed))
```

Each controller owns disjoint attributes on the same button: `aria-pressed`, the description, and
the roving `tabindex`.

### Select swatches

roach's color select shows a swatch in the trigger and one per item (`src/features/areas/AreaColorSelect.tsx`):

```tsx
<Select value={area.color ?? AUTOMATIC} onValueChange={value => onChange(value === AUTOMATIC ? null : value)}>
  <SelectTrigger showIcon={false} aria-label={`Color of ${area.name}`}>
    <span className={styles.swatch} style={{ background: color }} />
  </SelectTrigger>
  <SelectContent>
    <SelectItem value={AUTOMATIC}>Automatic</SelectItem>
    <SelectSeparator />
    {AREA_PALETTE.map(c => <SelectItem key={c.value} value={c.value}><span style={{ background: c.value }} />{c.name}</SelectItem>)}
  </SelectContent>
</Select>
```

The native trigger shows the swatch itself, so it carries no value span and no chevron. Every option carries the indicator, and the swatch goes beside its text:

```html
<div class="ui-select-root">
  <button type="button" class="ui-select-trigger" role="combobox" aria-haspopup="listbox"
          aria-controls="area-color-list" aria-label="Color of the item" popovertarget="area-color-popup" id="area-color-trigger">
    <span class="area-color-swatch" style="background: #c0392b" aria-hidden="true"></span>
  </button>
  <div popover class="ui-chrome ui-select-popup" id="area-color-popup" role="presentation" tabindex="-1">
    <div class="ui-select-list" role="listbox" id="area-color-list" aria-labelledby="area-color-label">
      <div class="ui-select-item" role="option" aria-selected="true" data-value="automatic">
        <span class="ui-select-indicator" aria-hidden="true">✓</span>
        <div class="ui-select-item-text">Automatic</div>
      </div>
      <div class="ui-select-separator" role="presentation"></div>
      <div class="ui-select-item" role="option" aria-selected="false" data-value="#c0392b">
        <span class="ui-select-indicator" aria-hidden="true">✓</span>
        <span class="area-color-swatch" style="background: #c0392b" aria-hidden="true"></span>
        <div class="ui-select-item-text">Red</div>
      </div>
    </div>
  </div>
</div>
```

```js
const color = createSelect(document.getElementById('area-color-trigger'))
document.getElementById('area-color-trigger').addEventListener('ui:select-change', event => {
  onChange(event.detail.value === 'automatic' ? null : event.detail.value)
})
```

### ToggleGroup arrays

roach passes a one-element array and guards the empty case (`src/features/pins/PinDetail.tsx`):

```tsx
<ToggleGroup
  aria-label="Status"
  value={[pin.status]}
  onValueChange={value => { if (value[0]) onUpdate(pin.id, { status: value[0] }) }}
>
  {STATUSES.map(s => <Toggle key={s} value={s} variant="secondary" size="sm">{STATUS_LABELS[s]}</Toggle>)}
</ToggleGroup>
```

Write the starting state into `aria-pressed`, and keep the array shape in the change detail:

```html
<div role="group" class="ui-toggle-group" aria-label="Status" id="status">
  <button type="button" class="ui-button ui-toggle" data-variant="secondary" data-size="sm" value="new" aria-pressed="true">New</button>
  <button type="button" class="ui-button ui-toggle" data-variant="secondary" data-size="sm" value="contacted" aria-pressed="false">Contacted</button>
</div>
```

```js
const group = createToggleGroup(document.getElementById('status'))
document.getElementById('status').addEventListener('ui:toggle-group-change', event => {
  const [status] = event.detail.value
  if (status) onUpdate(pin.id, { status })
})
```

A multiple group passes `{ multiple: true }`.

### The toast manager

roach creates one manager and keeps it at the module level (`src/lib/toasts.ts`):

```ts
import { createToastManager } from '@throw-if-null/ui'

export const toastManager = createToastManager()

export function showError(title: string, detail: string) {
  toastManager.add({ title, description: detail, type: 'error', priority: 'high', timeout: 0 })
}
```

The native manager has the same `add` call. There is no `ToastProvider` component: mount the manager where the application starts, and pass a `viewport` if the application owns one:

```js
const manager = createToastManager({ limit: 3, timeout: 5000 })
manager.add({ title, description: detail, type: 'error', priority: 'high', timeout: 0 })
```

The manager creates its viewport and announcement regions when no viewport is given. Call `manager.destroy()` before the page tears them down.

### Consumer CSS on `[data-pressed]`

roach styles a pressed toggle with the Base UI hook (`src/features/pins/PinDetail.module.css`):

```css
.status[data-pressed] {
  background-color: color-mix(in srgb, var(--status-color) 70%, white);
  color: #2f3437;
}
```

The native state is `aria-pressed="true"`:

```css
.status[aria-pressed="true"] {
  background-color: color-mix(in srgb, var(--status-color) 70%, white);
  color: #2f3437;
}
```

The same mapping applies to `[data-checked]` (`aria-checked="true"` on a menu radio item,
`aria-selected="true"` on a select option), `[data-open]` (`open` on a dialog, `:popover-open` on a
popover) and `[data-disabled]` (`:disabled` or `aria-disabled="true"`).
`docs/migration/component-inventory.md` section 3 maps every hook.

## Component documentation

Each family's native page follows the component page template of
[`docs/native-contract.md`](../native-contract.md): markup, classes and attributes with their owner,
accessible name and keyboard, no-JS behavior, controller (where one exists), browser caveats and the
0.7 migration. The audit at UI-044 found every component page with a copyable markup block, an
ownership table, a keyboard section, a no-JS section and a migration example. The Tokens page covers
the token tables instead of markup. The browser and accessibility checks are recorded in
[`manual-verification.md`](manual-verification.md).

## Legacy line

Keep a 0.x dependency if you are not ready to migrate: `npm install @throw-if-null/ui@legacy` gets
the last 0.7 release. The two APIs do not mount on the same widget: never run a Base UI component
and a native controller on the same element.
