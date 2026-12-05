import type { Meta, StoryObj } from '@storybook/html-vite'
import { expect, screen, userEvent, waitFor } from 'storybook/test'
import { createDialog } from '../native.js'

const closeGlyph = `<svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="square">
  <path d="M4 4l8 8M12 4l-8 8"></path>
</svg>`

// The legacy story's LoginDialog as native markup: the DOM capture in
// docs/migration/dom-baseline/components-dialog.html without what Base UI adds. The trigger opens
// the dialog by its id, and the close button and Cancel close it through the form.
const loginDialog = (id: string) => `
  <button type="button" class="ui-button" data-variant="primary" commandfor="${id}" command="show-modal">Open dialog</button>
  <dialog class="ui-chrome ui-dialog" id="${id}" aria-labelledby="${id}-title" aria-describedby="${id}-description">
    <div class="ui-chrome-titlebar ui-dialog-header">
      <h2 class="ui-chrome-title" id="${id}-title">Login</h2>
    </div>
    <p class="ui-dialog-description" id="${id}-description">Enter your name to continue.</p>
    <input class="ui-input" aria-label="Name" placeholder="id_name">
    <form method="dialog">
      <div class="ui-dialog-footer">
        <button class="ui-button">Cancel</button>
        <button type="button" class="ui-button" data-variant="primary">Enter</button>
      </div>
      <button class="ui-button ui-dialog-close" data-variant="ghost" data-size="icon-sm" aria-label="Close">
        ${closeGlyph}
      </button>
    </form>
  </dialog>`

// Renders the markup and creates the controller of each dialog in it, as a consumer's script does.
// `showModal()` needs the dialog on the page, and Storybook adds the returned element to the page
// right after the render function returns, so the dialog `openId` opens in a microtask.
function renderDialogs(html: string, openId?: string): HTMLElement {
  const root = document.createElement('div')
  root.innerHTML = html
  for (const dialog of root.querySelectorAll('dialog')) createDialog(dialog)
  const opened = openId ? root.querySelector<HTMLDialogElement>(`#${openId}`) : null
  if (opened) queueMicrotask(() => opened.showModal())
  return root
}

// A press and release at a point of the dialog, emulated as Testing Library does. A real click on
// the backdrop targets the dialog at a point outside its box (src/dialog/dialog.test.mjs checks
// that with trusted input).
async function clickDialogAt(dialog: HTMLElement, clientX: number, clientY: number) {
  await userEvent.pointer({ keys: '[MouseLeft]', target: dialog, coords: { clientX, clientY } })
}

const meta = {
  title: 'Components/Dialog',
} satisfies Meta

export default meta
type Story = StoryObj

export const Open: Story = {
  render: () => renderDialogs(loginDialog('login'), 'login'),
}

export const OpensAndCloses: Story = {
  render: () => renderDialogs(loginDialog('login')),
  play: async ({ canvas, step }) => {
    const trigger = canvas.getByRole('button', { name: 'Open dialog' })

    await step('dialog-named-described: the trigger opens a dialog named "Login" with its description', async () => {
      await userEvent.click(trigger)
      const dialog = await screen.findByRole('dialog', { name: 'Login' })
      await expect(dialog).toHaveAccessibleDescription('Enter your name to continue.')
    })

    await step('initial-focus: focus is on the first focusable element', async () => {
      await expect(screen.getByRole('textbox', { name: 'Name' })).toHaveFocus()
    })

    // The close button sits over the title bar and takes its text color.
    const close = screen.getByRole('button', { name: 'Close' })
    await step('close-matches-title: the close button has the color of the title', async () => {
      await expect(getComputedStyle(close).color).toBe(getComputedStyle(screen.getByRole('heading', { name: 'Login' })).color)
    })

    await step('close-button-closes: the close button closes the dialog', async () => {
      await userEvent.click(close)
      await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    })

    await step('focus-returns: focus is back on the trigger', async () => {
      await expect(trigger).toHaveFocus()
    })

    await step('backdrop-click-closes: a click inside leaves it open, a click on the backdrop closes it', async () => {
      await userEvent.click(trigger)
      const dialog = await screen.findByRole('dialog', { name: 'Login' })
      await userEvent.click(screen.getByText('Enter your name to continue.'))
      const box = dialog.getBoundingClientRect()
      await clickDialogAt(dialog, box.left + 4, box.bottom - 4)
      await expect(dialog).toHaveAttribute('open')
      await clickDialogAt(dialog, box.left - 10, box.bottom + 10)
      await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
      await expect(trigger).toHaveFocus()
    })
  },
}

// The dialog in a subtree with the default theme. In the top layer it still takes its tokens from
// its DOM ancestors, and its backdrop takes them from the dialog.
export const ThemeFromAncestor: Story = {
  render: () => renderDialogs(`
    <div data-theme="default" style="padding: 16px; background: var(--ui-color-bg)">
      ${loginDialog('themed-login')}
    </div>`, 'themed-login'),
  play: async ({ step }) => {
    const dialog = await screen.findByRole('dialog', { name: 'Login' })

    await step('theme-from-ancestor: on a retro page, the dialog renders with the default tokens', async () => {
      // Given: a retro page, the preview's initial theme, whose border width is 2px.
      await expect(document.documentElement).toHaveAttribute('data-theme', 'retro')
      await expect(getComputedStyle(document.documentElement).getPropertyValue('--ui-border-width')).toBe('2px')

      const titlebar = getComputedStyle(screen.getByRole('heading', { name: 'Login' }).parentElement!)
      await expect(getComputedStyle(dialog).borderTopWidth).toBe('1px')
      await expect(getComputedStyle(dialog).fontFamily).toBe('system-ui, sans-serif')
      await expect(getComputedStyle(dialog).backgroundColor).toBe('rgb(255, 255, 255)')
      await expect(titlebar.backgroundColor).toBe('rgb(255, 255, 255)')
      await expect(titlebar.color).toBe('rgb(24, 24, 27)')
      await expect(getComputedStyle(dialog, '::backdrop').backgroundColor).toBe('rgba(0, 0, 0, 0.2)')
    })
  },
}
