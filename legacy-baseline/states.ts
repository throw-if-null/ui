import { expect } from 'vitest'
import { page, userEvent, type Locator } from 'vitest/browser'

export interface InteractiveState {
  name: string
  /** Drives the story from the previous state into this one. */
  act(): Promise<void>
}

const SETTLE_TIMEOUT = 3000
const QUIET_PERIOD = 150

const nextFrame = () => new Promise<void>(resolve => requestAnimationFrame(() => resolve()))

/**
 * Waits until fonts are loaded, no animation runs and the DOM has not changed for 150 ms. Base UI
 * removes transition attributes and unmounts closed popups only after their transitions end.
 */
export async function settle(): Promise<void> {
  await document.fonts.ready
  let lastChange = performance.now()
  const observer = new MutationObserver(() => { lastChange = performance.now() })
  observer.observe(document.documentElement, { subtree: true, childList: true, attributes: true, characterData: true })
  try {
    const deadline = performance.now() + SETTLE_TIMEOUT
    while (performance.now() < deadline) {
      await nextFrame()
      const running = document.getAnimations().filter(animation => animation.playState === 'running')
      if (running.length > 0) {
        await Promise.all(running.map(animation => animation.finished.catch(() => undefined)))
      } else if (performance.now() - lastChange >= QUIET_PERIOD) {
        return
      }
    }
    throw new Error(`The DOM did not settle within ${SETTLE_TIMEOUT} ms`)
  } finally {
    observer.disconnect()
  }
}

const root = () => page.elementLocator(document.documentElement)

/**
 * Moves the pointer just outside the page. The pointer stays where the previous state left it, and
 * stories render at the top-left corner, so any point inside the page could hover a story.
 */
export function resetPointer(): Promise<void> {
  return userEvent.hover(root(), { position: { x: -1, y: -1 }, force: true })
}

/** Clicks a corner of the viewport that the open popup does not cover. */
async function clickOutsidePopup(): Promise<void> {
  const popups = [...document.querySelectorAll('[role="dialog"], [role="alertdialog"], [role="menu"], [role="listbox"]')]
  const rects = popups.map(popup => popup.getBoundingClientRect())
  const { innerWidth: width, innerHeight: height } = window
  const corners = [{ x: width - 10, y: height - 10 }, { x: 10, y: height - 10 }, { x: width - 10, y: 10 }]
  const outside = corners.find(({ x, y }) => rects.every(r => x < r.left || x > r.right || y < r.top || y > r.bottom))
  if (!outside) throw new Error('No viewport corner lies outside the open popup')
  await userEvent.click(root(), { position: outside, force: true })
}

const button = (name: string) => page.getByRole('button', { name, exact: true })
const visible = (locator: Locator) => expect.element(locator, { timeout: 3000 }).toBeVisible()
const absent = (locator: Locator) => expect.element(locator, { timeout: 3000 }).not.toBeInTheDocument()
const press = (keys: string) => userEvent.keyboard(keys)
const state = (name: string, act: () => Promise<unknown>): InteractiveState => ({ name, act: async () => { await act() } })

const outsideClick = state('outside-click', clickOutsidePopup)
const escape = state('escape', () => press('{Escape}'))
const tab = state('tab', () => userEvent.tab())
const arrowRight = state('arrow-right', () => press('{ArrowRight}'))

/**
 * The states each story or fixture is driven through after it renders, keyed by story id. One
 * without an entry has one state: as rendered. A state's act waits for an outcome only where a
 * story already asserts it, such as a popup opening, or where the state needs a defined end, such
 * as the end of scrolling. Otherwise the capture records whatever happens, for example after an
 * outside click.
 */
export const interactiveStates: Record<string, InteractiveState[]> = {
  'components-alertdialog--cancel-and-confirm': [
    state('open', async () => {
      await userEvent.click(button('Delete house'))
      await visible(page.getByRole('alertdialog'))
    }),
    outsideClick,
    escape,
  ],
  'components-button--secondary': [tab],
  'components-button--label-as-button': [tab, state('enter', () => press('{Enter}')), state('space', () => press(' '))],
  'components-button--label-as-button-disabled': [
    tab,
    state('click', () => userEvent.click(page.getByText('Import'), { force: true })),
  ],
  'components-dialog--opens-and-closes': [
    state('open', async () => {
      await userEvent.click(button('Open dialog'))
      await visible(page.getByRole('dialog'))
    }),
    outsideClick,
  ],
  'components-dropdownmenu--radio-item-selects-and-closes': [
    state('open', async () => {
      await userEvent.click(button('Sweden'))
      await visible(page.getByRole('menu'))
    }),
    state('arrow-down', () => press('{ArrowDown}')),
    escape,
    state('enter', async () => {
      await press('{Enter}')
      await visible(page.getByRole('menu'))
    }),
    outsideClick,
  ],
  'components-dropdownmenu--disabled-item': [
    state('open', async () => {
      await userEvent.click(button('Actions'))
      await visible(page.getByRole('menu'))
    }),
    state('arrow-down', () => press('{ArrowDown}')),
    state('arrow-down', () => press('{ArrowDown}')),
  ],
  'components-scrollarea--long-list': [
    state('hover', () => userEvent.hover(page.getByText('House 5', { exact: true }))),
    state('wheel', async () => {
      await userEvent.wheel(page.getByText('House 5', { exact: true }), { delta: { y: 120 } })
      // Base UI sets the scrolling attributes on scroll and removes them 500 ms after the last
      // scroll event. The state is the scrolled list once they are gone.
      await expect.poll(() => document.querySelector('[data-scrolling]')).not.toBeNull()
      await expect.poll(() => document.querySelector('[data-scrolling]'), { timeout: 3000 }).toBeNull()
    }),
  ],
  'components-select--selects-and-shows-label': [
    state('open', async () => {
      await userEvent.click(page.getByRole('combobox'))
      await visible(page.getByRole('listbox'))
    }),
    state('arrow-down', () => press('{ArrowDown}')),
    escape,
  ],
  'components-select--disabled': [state('click', () => userEvent.click(page.getByRole('combobox'), { force: true }))],
  'components-select--disabled-item': [
    state('open', async () => {
      await userEvent.click(page.getByRole('combobox'))
      await visible(page.getByRole('listbox'))
    }),
    state('arrow-down', () => press('{ArrowDown}')),
  ],
  'components-select--placeholder': [
    state('open', async () => {
      await userEvent.click(page.getByRole('combobox'))
      await visible(page.getByRole('listbox'))
    }),
  ],
  'components-sheet--opens-and-closes': [
    state('open', async () => {
      await userEvent.click(button('Open settings'))
      await visible(page.getByRole('dialog'))
    }),
    outsideClick,
  ],
  'components-slider--keyboard-step': [tab, arrowRight],
  'components-toast--shows-and-closes': [
    state('one-toast', async () => {
      await userEvent.click(button('Show toast'))
      await visible(page.getByText('House saved'))
    }),
    state('four-toasts', async () => {
      for (let i = 0; i < 3; i++) await userEvent.click(button('Show toast'))
      await expect.poll(() => document.querySelectorAll('.ui-toast').length).toBe(4)
    }),
  ],
  'components-toast--error-stays-until-closed': [
    state('error', async () => {
      await userEvent.click(button('Show error'))
      await visible(page.getByText('Could not save the house').first())
    }),
    state('close', async () => {
      await userEvent.click(page.getByLabelText('Close', { exact: true }))
      await absent(page.getByText('Could not save the house'))
    }),
  ],
  'components-toggle--ghost': [state('click', () => userEvent.click(button('Favorites only')))],
  'components-togglegroup--single-selection': [tab, arrowRight, state('space', () => press(' '))],
  'components-togglegroup--multiple': [tab, state('click', () => userEvent.click(button('Pins')))],
  'components-togglegroup--disabled': [tab],
  'components-toolbar--arrow-keys-toggles-and-tooltips': [
    state('tab', async () => {
      await userEvent.tab()
      await visible(page.getByText('Place pin (P)'))
    }),
    state('arrow-right', async () => {
      await press('{ArrowRight}')
      await visible(page.getByText('Draw area (D)'))
    }),
    state('space', () => press(' ')),
  ],
  'components-toolbar--disabled-item': [tab, arrowRight, state('enter', () => press('{Enter}')), arrowRight],
  'components-tooltip--shows-on-hover-and-focus': [
    state('hover', async () => {
      await userEvent.hover(button('Place pin'))
      await visible(page.getByText('Place pin (P)'))
    }),
    state('tab', async () => {
      await resetPointer()
      await absent(page.getByText('Place pin (P)'))
      await userEvent.tab()
      await visible(page.getByText('Place pin (P)'))
    }),
    escape,
  ],
}
