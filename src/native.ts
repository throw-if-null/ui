// The framework-free entry, built to dist/native/. It stays out of package.json `exports` until the
// 1.0.0 release replaces the React API with it (DECISIONS.md D-03).

export { createDialog } from './dialog/dialog.js'
export type { DialogHandle, DialogOptions } from './dialog/dialog.js'

export { createDropdownMenu } from './dropdown-menu/dropdown-menu.js'
export type { DropdownMenuHandle, DropdownMenuOptions, DropdownMenuPlacement } from './dropdown-menu/dropdown-menu.js'

export { retroPalettes } from './themes/retro.js'
export type { ColorMode, RetroPalette } from './themes/retro.js'

export { createToastManager } from './toast/toast.js'
export type { ToastManagerHandle, ToastManagerOptions, ToastOptions, ToastRef } from './toast/toast.js'

export { createToggle } from './toggle/toggle.js'
export type { ToggleChangeDetail, ToggleHandle } from './toggle/toggle.js'

export { createToggleGroup } from './toggle-group/toggle-group.js'
export type { ToggleGroupChangeDetail, ToggleGroupHandle, ToggleGroupOptions } from './toggle-group/toggle-group.js'

export { createTooltip, createTooltipGroup } from './tooltip/tooltip.js'
export type { TooltipGroup, TooltipGroupOptions, TooltipHandle, TooltipOptions, TooltipPlacement } from './tooltip/tooltip.js'

export { UiError } from './ui-error/ui-error.js'
export type { UiErrorCategory, UiErrorCode } from './ui-error/ui-error.js'
