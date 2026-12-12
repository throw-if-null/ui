import type { Meta, StoryObj } from '@storybook/html-vite'
import { expect, screen, userEvent, waitFor } from 'storybook/test'
import { createAlertDialog } from '../native.js'

// The legacy story's DeleteDialog as native markup: the DOM capture in
// docs/migration/dom-baseline/components-alertdialog.html without what Base UI adds. The trigger
// opens the dialog by its id, and the footer buttons close it through the form, whose values make
// the dialog's `returnValue` report which one the user activated.
const deleteDialog = (id: string) => `
  <button type="button" class="ui-button" data-variant="danger" commandfor="${id}" command="show-modal">Delete house</button>
  <dialog role="alertdialog" class="ui-chrome ui-alert-dialog" id="${id}" aria-labelledby="${id}-title" aria-describedby="${id}-description">
    <div class="ui-chrome-titlebar ui-alert-dialog-header">
      <h2 class="ui-chrome-title" id="${id}-title">Delete this house?</h2>
    </div>
    <p class="ui-alert-dialog-description" id="${id}-description">Red house and its log are deleted for all users.</p>
    <form method="dialog">
      <div class="ui-alert-dialog-footer">
        <button class="ui-button" data-variant="secondary" value="cancel">Cancel</button>
        <button class="ui-button" data-variant="danger" value="confirm">Delete</button>
      </div>
    </form>
  </dialog>`

// The destructive operation is the consumer's: a close listener acting on `confirm`. The counter
// holds how often the close listeners of the current render have run, and the play function reads
// it.
let confirmedDeletes = 0

// Renders the markup, creates the controller of the dialog in it, and adds the consumer's close
// listener, as a consumer's script does. `showModal()` needs the dialog on the page, and Storybook
// adds the returned element to the page right after the render function returns, so a dialog with
// `openId` opens in a microtask.
function renderDeleteDialog(html: string, openId?: string): HTMLElement {
  confirmedDeletes = 0
  const root = document.createElement('div')
  root.innerHTML = html
  for (const dialog of root.querySelectorAll('dialog')) {
    createAlertDialog(dialog)
    const counted = dialog as HTMLDialogElement
    counted.addEventListener('close', () => {
      if (counted.returnValue === 'confirm') confirmedDeletes += 1
    })
  }
  const opened = openId ? root.querySelector<HTMLDialogElement>(`#${openId}`) : null
  if (opened) queueMicrotask(() => opened.showModal())
  return root
}

// A press and release at a point of the dialog, emulated as Testing Library does. A real click on
// the backdrop targets the dialog at a point outside its box (src/alert-dialog/alert-dialog.test.mjs
// checks with trusted input that even then it stays open).
async function clickDialogAt(dialog: HTMLElement, clientX: number, clientY: number) {
  await userEvent.pointer({ keys: '[MouseLeft]', target: dialog, coords: { clientX, clientY } })
}

const meta = {
  title: 'Components/AlertDialog',
} satisfies Meta

export default meta
type Story = StoryObj

// The first render, without its play function, is the story's screenshot: the open dialog with the
// focus on Cancel, as the legacy capture of this story shows.
export const Open: Story = {
  render: () => renderDeleteDialog(deleteDialog('house'), 'house'),
  play: async ({ step }) => {
    const dialog = await screen.findByRole('alertdialog', { name: 'Delete this house?' })

    await step('alertdialog-named: the open dialog is an alert dialog named "Delete this house?" with its description', async () => {
      await expect(dialog).toHaveAccessibleDescription('Red house and its log are deleted for all users.')
    })

    await step('safe-initial-focus: focus is on Cancel', async () => {
      await expect(screen.getByRole('button', { name: 'Cancel' })).toHaveFocus()
    })
  },
}

export const CancelAndConfirm: Story = {
  render: () => renderDeleteDialog(deleteDialog('house')),
  play: async ({ canvas, step }) => {
    const trigger = canvas.getByRole('button', { name: 'Delete house' })

    await step('cancel-no-action: activating Cancel closes it with returnValue "cancel" and runs no deletion', async () => {
      await userEvent.click(trigger)
      const dialog = (await screen.findByRole('alertdialog', { name: 'Delete this house?' })) as HTMLDialogElement
      await userEvent.click(screen.getByRole('button', { name: 'Cancel' }))
      await waitFor(() => expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument())
      await expect(dialog.returnValue).toBe('cancel')
      await expect(confirmedDeletes).toBe(0)
    })

    await step('focus-returns: focus is back on the trigger', async () => {
      await expect(trigger).toHaveFocus()
    })

    await step('confirm-once: activating Delete closes it with returnValue "confirm" and a close listener acting on confirm runs once', async () => {
      await userEvent.click(trigger)
      const dialog = (await screen.findByRole('alertdialog')) as HTMLDialogElement
      await userEvent.click(screen.getByRole('button', { name: 'Delete' }))
      await waitFor(() => expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument())
      await expect(dialog.returnValue).toBe('confirm')
      await expect(confirmedDeletes).toBe(1)
    })

    await step('no-backdrop-dismiss: a click on the backdrop leaves the dialog open', async () => {
      await userEvent.click(trigger)
      const dialog = (await screen.findByRole('alertdialog')) as HTMLDialogElement
      const box = dialog.getBoundingClientRect()
      await clickDialogAt(dialog, box.left - 10, box.bottom + 10)
      await expect(dialog).toHaveAttribute('open')
      // Clean up for the accessibility check: the consumer's Cancel closes it through the form.
      await userEvent.click(screen.getByRole('button', { name: 'Cancel' }))
      await waitFor(() => expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument())
    })
  },
}
