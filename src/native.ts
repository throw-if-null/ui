// The framework-free entry, built to dist/native/. It stays out of package.json `exports` until the
// 1.0.0 release replaces the React API with it (DECISIONS.md D-03).

export { retroPalettes } from './themes/retro.js'
export type { ColorMode, RetroPalette } from './themes/retro.js'

export { createToggle } from './toggle/toggle-controller.js'
export type { ToggleChangeDetail, ToggleHandle } from './toggle/toggle-controller.js'

export { UiError } from './ui-error/ui-error.js'
export type { UiErrorCategory, UiErrorCode } from './ui-error/ui-error.js'
