import { UiError } from '../ui-error/ui-error.js'

/** The `detail` of the `ui:toggle-change` event. */
export interface ToggleChangeDetail {
  /** Whether the toggle is pressed after the change. */
  readonly pressed: boolean
}

declare global {
  interface GlobalEventHandlersEventMap {
    'ui:toggle-change': CustomEvent<ToggleChangeDetail>
  }
}

/** Controls one toggle. `createToggle` returns it. */
export interface ToggleHandle {
  /** Whether the toggle is pressed, that is, whether its `aria-pressed` is `"true"`. */
  readonly pressed: boolean
  /**
   * Writes `aria-pressed` and dispatches no event. Raises `invalid-argument` `toggle/not-a-boolean`
   * if `pressed` is not a boolean.
   */
  setPressed(pressed: boolean): void
  /**
   * Removes the click listener and the mark. `aria-pressed` keeps its value. A second call does
   * nothing.
   */
  destroy(): void
}

const MARK = Symbol.for('@throw-if-null/ui:toggle')

/**
 * Makes a `<button>` with `aria-pressed="true"` or `aria-pressed="false"` a toggle. Each click on it,
 * including the click a browser dispatches for Enter and Space, flips `aria-pressed` and then
 * dispatches `ui:toggle-change` on the button. The event bubbles, is not cancelable and is not
 * composed. A disabled button receives no click. The controller adds no attribute, and it writes
 * `aria-pressed` until `destroy()`.
 *
 * Raises a `UiError` and leaves the element as it was:
 *
 * - `invalid-markup` `toggle/not-a-button`: `root` is not a `<button>`.
 * - `invalid-state` `toggle/already-enhanced`: `root` already has a toggle controller.
 * - `invalid-markup` `toggle/invalid-pressed`: `aria-pressed` is missing, or is neither `true` nor
 *   `false`.
 *
 * After `destroy()`, `pressed` and `setPressed()` raise `invalid-state` `toggle/destroyed`.
 */
export function createToggle(root: Element): ToggleHandle {
  if ((root as Element | null | undefined)?.localName !== 'button') {
    throw new UiError('invalid-markup', 'toggle/not-a-button', 'createToggle needs a <button> element.')
  }
  if (MARK in root) {
    throw new UiError('invalid-state', 'toggle/already-enhanced', 'This button already has a toggle controller.')
  }
  const initial = root.getAttribute('aria-pressed')
  if (initial !== 'true' && initial !== 'false') {
    throw new UiError('invalid-markup', 'toggle/invalid-pressed', 'A toggle needs aria-pressed="true" or aria-pressed="false".')
  }

  const listeners = new AbortController()
  let destroyed = false
  const isPressed = () => root.getAttribute('aria-pressed') === 'true'
  const write = (pressed: boolean) => root.setAttribute('aria-pressed', String(pressed))
  const assertLive = () => {
    if (destroyed) throw new UiError('invalid-state', 'toggle/destroyed', 'This toggle controller is destroyed.')
  }

  root.addEventListener('click', () => {
    const pressed = !isPressed()
    write(pressed)
    root.dispatchEvent(new CustomEvent<ToggleChangeDetail>('ui:toggle-change', { bubbles: true, detail: { pressed } }))
  }, { signal: listeners.signal })
  Object.defineProperty(root, MARK, { value: true, configurable: true })

  return {
    get pressed() {
      assertLive()
      return isPressed()
    },
    setPressed(pressed) {
      assertLive()
      if (typeof pressed !== 'boolean') {
        throw new UiError('invalid-argument', 'toggle/not-a-boolean', 'setPressed takes true or false.')
      }
      write(pressed)
    },
    destroy() {
      if (destroyed) return
      destroyed = true
      listeners.abort()
      Reflect.deleteProperty(root, MARK)
    },
  }
}
