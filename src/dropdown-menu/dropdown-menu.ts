import { UiError } from '../ui-error/ui-error.js'
import { positionPopup } from '../positioning/positioning.js'
import type { PopupPlacement } from '../positioning/positioning.js'

/** The `placement` option of `createDropdownMenu`, from the positioning crosscut's placements. */
export type DropdownMenuPlacement = PopupPlacement

export interface DropdownMenuOptions {
  /**
   * Where the menu opens against the trigger: one of the six vertical placements of the
   * positioning crosscut ([DECISIONS.md](../../docs/decisions/D-28-popup-positioning-local-module.md)
   * D-28). Default `'bottom-start'`.
   */
  placement?: DropdownMenuPlacement
  /** Distance between the trigger and the menu, in px, `0` or more. Default `6`. */
  sideOffset?: number
}

export interface DropdownMenuHandle {
  /**
   * Closes an open menu and removes everything the controller added: its listeners, the
   * positioning's listeners and writes on the menu, and the trigger's `aria-expanded` if the
   * controller added it. A second call does nothing.
   */
  destroy(): void
}

const MARK = Symbol.for('@throw-if-null/ui:dropdown-menu')

const PLACEMENTS = ['bottom', 'bottom-start', 'bottom-end', 'top', 'top-start', 'top-end'] as const

/**
 * Makes a `<button aria-haspopup="menu">` whose `popovertarget` names a `<div popover role="menu">`
 * open and control that menu. The menu is a popover: the browser carries it in the top layer and
 * dismisses it on an outside press and on a close request. The controller adds what the browsers do
 * not: the trigger's `aria-expanded`, positioning while the menu is open, the APG keyboard behavior
 * and roving focus (D-13), and close on item activation.
 *
 * The trigger's `aria-haspopup="menu"`, the menu's `popovertarget` link, `role="menu"`,
 * `tabindex="-1"` and every item are consumer markup. An item is a `<button role="menuitem">`; its
 * native `click` is the activation event, and the controller closes the menu after it. A disabled
 * item is a `<button disabled>`: the controller skips it when it moves focus. The controller adds
 * `aria-expanded` on the trigger and, through the positioning crosscut, `left`, `top`,
 * `--available-height`, `--anchor-width`, `--transform-origin`, `data-side` and `data-align` on the
 * menu. It dispatches no `ui:` event: the platform has an event for every transition (`click` on an
 * item, `toggle` on the menu), and D-01 forbids a duplicate.
 *
 * Keys on the trigger: Enter, Space and a click open the menu through the button's native
 * activation, with focus on the first item; the controller handles ArrowDown, which opens with
 * focus on the first item, and ArrowUp, which opens with focus on the last. Keys in the menu:
 * ArrowDown and ArrowUp wrap, Home and End jump, a typed letter moves to the next item whose text
 * starts with it, disabled items are skipped, hovering an item focuses it, Escape closes the menu
 * and cancels the `keydown`, and Tab closes the menu and lets focus move on.
 *
 * Raises a `UiError` before it changes anything:
 *
 * - `invalid-markup` `dropdown-menu/not-a-button`: `trigger` is not a `<button>`.
 * - `invalid-argument` `dropdown-menu/invalid-option`: `options` is not an object, `placement` is
 *   not one of the six placements, or `sideOffset` is not a number of px `0` or more.
 * - `invalid-state` `dropdown-menu/already-enhanced`: the trigger already has a menu controller.
 * - `invalid-markup` `dropdown-menu/not-a-trigger`: `aria-haspopup` is missing or is not `menu`.
 * - `invalid-markup` `dropdown-menu/no-menu`: the trigger has no `popovertarget`, its target is
 *   missing, or the target has no `popover` attribute.
 */
export function createDropdownMenu(trigger: HTMLButtonElement, options: DropdownMenuOptions = {}): DropdownMenuHandle {
  // The type tag rather than instanceof, so that a trigger from another window passes too.
  if (Object.prototype.toString.call(trigger) !== '[object HTMLButtonElement]') {
    throw new UiError('invalid-markup', 'dropdown-menu/not-a-button', 'createDropdownMenu needs a <button> element as the trigger.')
  }
  if (typeof options !== 'object' || options === null) {
    throw new UiError('invalid-argument', 'dropdown-menu/invalid-option', 'The options of createDropdownMenu must be an object.')
  }
  const { placement = 'bottom-start', sideOffset = 6 } = options
  if (!PLACEMENTS.includes(placement)) {
    throw new UiError('invalid-argument', 'dropdown-menu/invalid-option', `placement is ${JSON.stringify(placement)}; use one of ${PLACEMENTS.join(', ')}.`)
  }
  if (typeof sideOffset !== 'number' || !Number.isFinite(sideOffset) || sideOffset < 0) {
    throw new UiError('invalid-argument', 'dropdown-menu/invalid-option', 'sideOffset must be a number of px, 0 or more.')
  }
  if (Object.hasOwn(trigger, MARK)) {
    throw new UiError('invalid-state', 'dropdown-menu/already-enhanced', 'This trigger already has a dropdown menu controller.')
  }
  if (trigger.getAttribute('aria-haspopup') !== 'menu') {
    throw new UiError('invalid-markup', 'dropdown-menu/not-a-trigger', 'A menu trigger needs aria-haspopup="menu".')
  }
  const menuId = trigger.getAttribute('popovertarget')
  const root = trigger.getRootNode()
  // A document and a shadow root have getElementById; a tree that is not in the page yet, such as a
  // template the consumer fills before inserting, has only querySelector.
  const menu: HTMLElement | null = menuId
    ? ('getElementById' in root
        ? (root as Document | ShadowRoot).getElementById(menuId)
        : (root as ParentNode).querySelector(`#${CSS.escape(menuId)}`)) as HTMLElement | null
    : null
  if (menu === null || !menu.hasAttribute('popover')) {
    throw new UiError('invalid-markup', 'dropdown-menu/no-menu', `No <div popover> with id "${menuId ?? ''}" sits where the trigger's popovertarget points.`)
  }

  const listeners = new AbortController()
  let destroyed = false
  // The listeners a controller holds only while its menu is open (D-08).
  let openListeners: AbortController | null = null
  let positioning: { destroy(): void } | null = null
  // A press on the trigger closes an open menu, and the click that follows the press must not
  // reopen it.
  let swallowClick = false
  // Whether the close returns focus to the trigger: an outside press and Escape do, Tab and a
  // trigger press do not.
  let focusReturnOnClose = false
  const addedExpanded = !trigger.hasAttribute('aria-expanded')

  const isOpen = () => menu.matches(':popover-open')

  const items = () => [...menu.querySelectorAll<HTMLButtonElement>('button[role="menuitem"]')]
  const enabledItems = () =>
    items().filter(item => !item.disabled && item.getAttribute('aria-disabled') !== 'true')

  const listenWhileOpen = () => {
    const scope = new AbortController()
    // An outside press closes the menu through this listener rather than the browser's light
    // dismissal alone: the controller closes first, and cancelling the press keeps its focus and
    // selection from moving off the trigger, which the legacy menu returns to. The press's click
    // still reaches the element outside. A press on the trigger closes it and swallows the click
    // that follows, so that the trigger toggles instead of reopening.
    document.addEventListener('pointerdown', event => {
      if (!isOpen()) return
      const target = event.target
      if (!(target instanceof Node) || menu.contains(target)) return
      const fromTrigger = trigger.contains(target)
      if (fromTrigger) swallowClick = true
      event.preventDefault()
      close(!fromTrigger)
    }, { capture: true, signal: scope.signal })
    // Hovering an item focuses it, so that the highlight the CSS styles with `:focus` follows the
    // pointer as it does in the legacy menu. A disabled item receives no item-targeted mouseover,
    // so the focus stays where it is.
    menu.addEventListener('mouseover', event => {
      const item = event.target instanceof Element ? event.target.closest<HTMLButtonElement>('button[role="menuitem"]') : null
      if (item !== null) item.focus()
    }, { signal: scope.signal })
    return scope
  }

  const open = (focus: 'first' | 'last') => {
    if (destroyed || isOpen()) return
    menu.showPopover()
    trigger.setAttribute('aria-expanded', 'true')
    positioning ??= positionPopup(trigger, menu, { placement, sideOffset })
    openListeners ??= listenWhileOpen()
    const enabled = enabledItems()
    const item = focus === 'last' ? enabled[enabled.length - 1] : enabled[0]
    if (item) item.focus()
    else menu.focus()
  }

  const close = (returnFocus: boolean) => {
    if (!isOpen()) return
    trigger.setAttribute('aria-expanded', 'false')
    openListeners?.abort()
    openListeners = null
    positioning?.destroy()
    positioning = null
    focusReturnOnClose = returnFocus
    menu.hidePopover()
    if (returnFocus && trigger.isConnected && !trigger.matches(':focus')) trigger.focus()
  }

  trigger.addEventListener('click', event => {
    event.preventDefault()
    if (swallowClick) {
      swallowClick = false
      return
    }
    if (isOpen()) close(true)
    else open('first')
  }, { signal: listeners.signal })

  // The trigger's arrow keys are script-handled, so that they work the same for trusted and emulated
  // input. Enter and Space need no handler: the button's native activation fires its click, which
  // opens the menu, in every browser at the support floor.
  trigger.addEventListener('keydown', (event: KeyboardEvent) => {
    if (isOpen() || event.ctrlKey || event.metaKey || event.altKey) return
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      open('first')
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      open('last')
    }
  }, { signal: listeners.signal })

  menu.addEventListener('click', event => {
    const item = event.target instanceof Element ? event.target.closest<HTMLButtonElement>('button[role="menuitem"]') : null
    if (item !== null) close(true)
  }, { signal: listeners.signal })

  menu.addEventListener('keydown', (event: KeyboardEvent) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return
    const key = event.key
    if (key === 'Escape') {
      // The Escape close is the browser's close request; cancelling the keydown keeps the rest of
      // the page from reacting to it.
      event.preventDefault()
      close(true)
      return
    }
    if (key === 'Tab') {
      close(false)
      return
    }
    const enabled = enabledItems()
    if (enabled.length === 0) return
    const current = document.activeElement instanceof Element ? enabled.indexOf(document.activeElement as HTMLButtonElement) : -1
    let next: HTMLButtonElement | null = null
    if (key === 'ArrowDown') {
      next = enabled[(current + 1) % enabled.length]
    } else if (key === 'ArrowUp') {
      next = enabled[current <= 0 ? enabled.length - 1 : current - 1]
    } else if (key === 'Home') {
      next = enabled[0]
    } else if (key === 'End') {
      next = enabled[enabled.length - 1]
    } else if (key.length === 1 && key !== ' ') {
      const letter = key.toLowerCase()
      for (let step = 1; step <= enabled.length; step += 1) {
        const candidate = enabled[(current + step) % enabled.length]
        if (candidate.textContent?.trim().toLowerCase().startsWith(letter)) {
          next = candidate
          break
        }
      }
    }
    if (next !== null) {
      event.preventDefault()
      next.focus()
    }
  }, { signal: listeners.signal })

  // Everything runs through this listener, whoever opens or closes the menu: the controller's own
  // paths close synchronously before it, and it repeats their work idempotently. It is the only
  // path of a close the controller does not initiate, such as a close request while focus is
  // outside the menu.
  menu.addEventListener('toggle', event => {
    if (event.newState === 'open') {
      trigger.setAttribute('aria-expanded', 'true')
      positioning ??= positionPopup(trigger, menu, { placement, sideOffset })
      openListeners ??= listenWhileOpen()
    } else {
      trigger.setAttribute('aria-expanded', 'false')
      openListeners?.abort()
      openListeners = null
      positioning?.destroy()
      positioning = null
      if (focusReturnOnClose) {
        focusReturnOnClose = false
        if (trigger.isConnected && !trigger.matches(':focus')) trigger.focus()
      }
    }
  }, { signal: listeners.signal })

  trigger.setAttribute('aria-expanded', 'false')
  Object.defineProperty(trigger, MARK, { value: true, configurable: true })

  return {
    destroy() {
      if (destroyed) return
      destroyed = true
      close(false)
      listeners.abort()
      if (addedExpanded) trigger.removeAttribute('aria-expanded')
      // The positioning writes stay while the menu is open or leaving; destroy() is the last
      // moment they may go.
      for (const property of ['left', 'top', '--available-height', '--anchor-width', '--transform-origin']) {
        menu.style.removeProperty(property)
      }
      menu.removeAttribute('data-side')
      menu.removeAttribute('data-align')
      // removeProperty leaves an empty style attribute, which the browser serializes as style="".
      if (menu.getAttribute('style') === '') menu.removeAttribute('style')
      Reflect.deleteProperty(trigger, MARK)
    },
  }
}
