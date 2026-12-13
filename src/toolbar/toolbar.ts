import { createControllerLifecycle } from '../controller-lifecycle/controller-lifecycle.js'
import { UiError } from '../ui-error/ui-error.js'

/** Controls one toolbar. `createToolbar` returns it. */
export interface ToolbarHandle {
  /**
   * Removes the listeners and the `tabindex` attributes the controller added. A second call does
   * nothing.
   */
  destroy(): void
}

export interface ToolbarOptions {
  // The orientation is read from the root's `aria-orientation` (default `horizontal`); no option
  // changes it. The index signature keeps this an object type rather than an empty one.
  [key: string]: unknown
}

/**
 * Makes the `<button>` elements inside an element with `role="toolbar"` share one roving tab stop.
 * Arrow keys move focus between the items and wrap around, Home and End jump to the first and last
 * item, and the tab stop follows focus. A disabled item — one with `aria-disabled="true"` or a
 * `disabled` attribute — stays focusable, takes the roving focus and does not activate. The
 * controller owns the items' `tabindex` only; their own state, such as a toggle's `aria-pressed`,
 * stays theirs. It composes with the other controllers on the same button.
 *
 * Raises a `UiError` and leaves the toolbar as it was:
 *
 * - `invalid-markup` `toolbar/not-a-toolbar`: `root` has no `role="toolbar"`.
 * - `invalid-markup` `toolbar/without-item`: `root` holds no `<button>`.
 * - `invalid-argument` `toolbar/invalid-option`: `options` is not an object.
 * - `invalid-state` `toolbar/already-enhanced`: `root` already has a toolbar controller.
 *
 * After `destroy()`, the handle raises `invalid-state` `toolbar/destroyed` for every other method.
 */
export function createToolbar(root: Element, options: ToolbarOptions = {}): ToolbarHandle {
  if ((root as Element | null | undefined)?.getAttribute?.('role') !== 'toolbar') {
    throw new UiError('invalid-markup', 'toolbar/not-a-toolbar', 'createToolbar needs an element with role="toolbar".')
  }
  if (typeof options !== 'object' || options === null) {
    throw new UiError('invalid-argument', 'toolbar/invalid-option', 'The options of createToolbar must be an object.')
  }

  const items = [...(root as Element).querySelectorAll('button')]
  if (items.length === 0) {
    throw new UiError('invalid-markup', 'toolbar/without-item', 'A toolbar needs at least one <button>.')
  }

  const isDisabled = (item: Element) => item.hasAttribute('disabled') || item.getAttribute('aria-disabled') === 'true'
  const isVertical = () => root.getAttribute('aria-orientation') === 'vertical' || root.getAttribute('data-orientation') === 'vertical'

  const lifecycle = createControllerLifecycle(root, 'toolbar', () => {
    for (const item of items) item.removeAttribute('tabindex')
  })

  const setTabStop = (focused: Element) => {
    for (const item of items) item.setAttribute('tabindex', item === focused ? '0' : '-1')
  }

  // One roving tab stop: the first focusable item, or the first item when none is focusable.
  const firstFocusable = items.findIndex(item => !isDisabled(item))
  setTabStop(items[firstFocusable === -1 ? 0 : firstFocusable])

  // A disabled item stays focusable but does not activate.
  for (const item of items) {
    if (!isDisabled(item)) continue
    item.addEventListener('click', event => {
      event.preventDefault()
      event.stopPropagation()
    }, { capture: true, signal: lifecycle.signal })
    item.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault()
        event.stopPropagation()
      }
    }, { capture: true, signal: lifecycle.signal })
  }

  const onKeydown = (item: Element) => (event: KeyboardEvent) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return
    const index = items.indexOf(item as HTMLButtonElement)
    const forward = isVertical() ? 'ArrowDown' : 'ArrowRight'
    const backward = isVertical() ? 'ArrowUp' : 'ArrowLeft'
    let next: Element | null = null
    if (event.key === forward) next = items[(index + 1) % items.length]
    else if (event.key === backward) next = items[(index - 1 + items.length) % items.length]
    else if (event.key === 'Home') next = items[0]
    else if (event.key === 'End') next = items[items.length - 1]
    if (next === null || next === item) return
    event.preventDefault()
    ;(next as HTMLElement).focus()
  }

  for (const item of items) {
    item.addEventListener('focus', () => setTabStop(item), { signal: lifecycle.signal })
    item.addEventListener('keydown', onKeydown(item) as EventListener, { signal: lifecycle.signal })
  }

  return {
    destroy: lifecycle.destroy,
  }
}