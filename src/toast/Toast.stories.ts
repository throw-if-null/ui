import type { Meta, StoryObj } from '@storybook/html-vite'
import { expect, userEvent, waitFor } from 'storybook/test'
import { createToastManager, type ToastManagerHandle } from '../native.js'

// The managers that the play functions create. The cleanup that beforeEach returns destroys them
// when Storybook leaves or re-renders the story.
const managers: ToastManagerHandle[] = []

const triggers = `
  <div style="display: flex; gap: 8px">
    <button type="button" class="ui-button" data-variant="secondary">Show toast</button>
    <button type="button" class="ui-button" data-variant="danger">Show error</button>
  </div>`

// The computed value of `property` for `value`, such as a token, in the theme of `element`.
function resolve(element: Element, property: string, value: string): string {
  const probe = document.createElement('span')
  probe.style.setProperty(property, value)
  element.after(probe)
  const resolved = getComputedStyle(probe).getPropertyValue(property)
  probe.remove()
  return resolved
}

const meta = {
  title: 'Components/Toast',
  beforeEach: () => () => {
    for (const manager of managers.splice(0)) manager.destroy()
  },
} satisfies Meta

export default meta
type Story = StoryObj

export const ShowsAndCloses: Story = {
  render: () => triggers,
  play: async ({ canvas, step }) => {
    // The consumer's script: create the manager, then show a toast from the button. The timer
    // here is short, so that the story can watch a toast close.
    const manager = createToastManager({ timeout: 600 })
    managers.push(manager)
    const button = canvas.getByRole('button', { name: 'Show toast' })
    button.addEventListener('click', () => {
      manager.add({ title: 'House saved', description: 'Tyla Glas is now a top pick.' })
    })

    await step('shows-window: a toast with its title and description appears bottom-right, newest nearest the corner', async () => {
      await userEvent.click(button)
      const viewport = document.querySelector('.ui-toast-viewport')!
      const toast = viewport.querySelector('.ui-toast')!
      await expect(toast.querySelector('.ui-chrome-title')).toHaveTextContent('House saved')
      await expect(toast.querySelector('.ui-toast-description')).toHaveTextContent('Tyla Glas is now a top pick.')
      manager.add({ title: 'Second', description: 'Also saved.' })
      const [newest, older] = [...viewport.querySelectorAll('.ui-toast')]
      await expect(newest.getBoundingClientRect().bottom).toBeGreaterThan(older.getBoundingClientRect().bottom)
      // The viewport is fixed to the bottom-right corner, one --ui-space-4 from each edge.
      const rect = viewport.getBoundingClientRect()
      await expect(Math.abs(window.innerWidth - 16 - rect.right)).toBeLessThan(2)
      await expect(Math.abs(window.innerHeight - 16 - rect.bottom)).toBeLessThan(2)
    })

    await step('normal-announced-politely: a normal toast is announced through the polite status region', async () => {
      manager.add({ title: 'Announced politely', description: 'Saved a copy.' })
      const status = document.querySelector('[role="status"]')!
      await expect(status).toHaveAttribute('aria-live', 'polite')
      await expect(status).toHaveTextContent('Announced politely')
      // The replacement of the legacy role="dialog" assertion: a toast has no dialog role (D-05);
      // the status region announces it.
      await expect(document.querySelector('[role="dialog"]')).toBeNull()
    })

    await step('text-only: a title containing markup renders as text', async () => {
      manager.add({ title: '<b>House</b> saved', timeout: 0 })
      const toast = document.querySelector('.ui-toast')!
      await expect(toast.querySelector('.ui-chrome-title')).toHaveTextContent('<b>House</b> saved')
      await expect(toast.querySelector('b')).toBeNull()
    })

    // The timer's pause while hovered or focused needs trusted pointer and focus input; the node
    // tests in src/toast/toast.test.mjs assert it (the dialog.test.mjs precedent).
    await step('times-out: a toast closes after its timeout', async () => {
      manager.add({ title: 'Timed' })
      const toast = document.querySelector('.ui-toast')!
      await expect(toast.isConnected).toBe(true)
      await waitFor(() => expect(toast.isConnected).toBe(false))
    })
  },
}

export const ErrorStaysUntilClosed: Story = {
  render: () => triggers,
  play: async ({ canvas, step }) => {
    // A short manager timeout makes the persistence observable: an error toast outlives it.
    const manager = createToastManager({ timeout: 300 })
    managers.push(manager)
    const button = canvas.getByRole('button', { name: 'Show error' })
    button.addEventListener('click', () => {
      manager.add({
        title: 'Could not save the house',
        description: 'TypeError: Failed to fetch',
        type: 'error',
        priority: 'high',
        timeout: 0,
      })
    })

    await step('error-announced: a high-priority toast is announced through the assertive alert region', async () => {
      await userEvent.click(button)
      const toast = document.querySelector('.ui-toast')!
      await expect(toast).toHaveAttribute('data-type', 'error')
      const alert = document.querySelector('[role="alert"]')!
      await expect(alert).toHaveAttribute('aria-live', 'assertive')
      await expect(alert).toHaveTextContent('Could not save the house')
      await expect(alert).toHaveTextContent('TypeError: Failed to fetch')
    })

    await step('error-persists: the title bar takes the danger colors and the toast stays until the user activates Close', async () => {
      const toast = document.querySelector('.ui-toast')!
      // The manager's timeout is 300 ms; the error toast has none, so it outlives the timeout and
      // its exit transition, which a 300 ms toast would not.
      await new Promise(resolve => setTimeout(resolve, 800))
      await expect(toast.isConnected).toBe(true)
      const titlebar = toast.querySelector('.ui-chrome-titlebar')!
      await expect(getComputedStyle(titlebar).backgroundColor).toBe(resolve(toast, 'background-color', 'var(--ui-color-danger)'))
      await userEvent.click(toast.querySelector('button[aria-label="Close"]')!)
      await waitFor(() => expect(toast.isConnected).toBe(false))
    })
  },
}

export const Limit: Story = {
  render: () => '<p style="margin: 0">Four toasts, limit 3: the oldest waits hidden until one closes.</p>',
  play: async ({ step }) => {
    const manager = createToastManager()
    managers.push(manager)
    await step('limit: with four toasts and limit 3, three are visible and the held oldest appears when one closes', async () => {
      for (const title of ['One', 'Two', 'Three', 'Four']) {
        manager.add({ title, timeout: 0 })
      }
      const viewport = manager.viewport
      await expect(viewport.querySelectorAll('.ui-toast:not([hidden])')).toHaveLength(3)
      await expect(viewport.querySelector('.ui-toast[hidden] .ui-chrome-title')).toHaveTextContent('One')
      await userEvent.click(viewport.querySelector('.ui-toast:not([hidden]) button[aria-label="Close"]')!)
      await waitFor(() => expect(viewport.querySelectorAll('.ui-toast:not([hidden])')).toHaveLength(3))
      // The closing toast fades out before the manager removes its node.
      await waitFor(() => expect(viewport.querySelectorAll('.ui-toast[hidden]')).toHaveLength(0))
    })
  },
}

export const TwoManagers: Story = {
  render: () =>
    `${triggers}<div class="ui-toast-viewport" id="own-viewport" role="region" aria-label="Server notifications" tabindex="0"></div>`,
  play: async ({ step }) => {
    // One manager creates its viewport; one uses the caller's. The caller names its own region,
    // so that the two regions stay distinguishable.
    const created = createToastManager()
    const own = createToastManager({ viewport: document.getElementById('own-viewport')! })
    managers.push(created, own)
    await step('two-managers: two managers with different viewports each show only their own toasts', async () => {
      created.add({ title: 'From the created viewport', timeout: 0 })
      own.add({ title: 'From the caller\'s viewport', timeout: 0 })
      await expect(created.viewport).toHaveTextContent('From the created viewport')
      await expect(created.viewport).not.toHaveTextContent('From the caller\'s viewport')
      await expect(own.viewport).toHaveTextContent('From the caller\'s viewport')
      await expect(own.viewport).not.toHaveTextContent('From the created viewport')
    })
  },
}

// The first render, without its play function, is the story's screenshot: two toasts at rest, one
// of each type. The viewport is the caller's, inside the story root, so that re-renders of the
// story reuse it instead of leaving a viewport on the page.
export const Shown: Story = {
  render: () => {
    const root = document.createElement('div')
    root.innerHTML = `<p style="margin: 0 0 200px 0">Toasts shown by a toast manager.</p>
      <div class="ui-toast-viewport" role="region" aria-label="Notifications" tabindex="0"></div>`
    const manager = createToastManager({ viewport: root.querySelector('.ui-toast-viewport')! })
    managers.push(manager)
    manager.add({ title: 'House saved', description: 'Tyla Glas is now a top pick.' })
    manager.add({ title: 'Could not save the house', description: 'TypeError: Failed to fetch', type: 'error', timeout: 0 })
    return root
  },
}
