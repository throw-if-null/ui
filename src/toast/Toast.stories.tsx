import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, screen, userEvent, waitFor } from 'storybook/test'
import { Button, ToastProvider, createToastManager } from '../index'

function Demo() {
  const [manager] = useState(() => createToastManager())
  return (
    <ToastProvider toastManager={manager}>
      <div style={{ display: 'flex', gap: 8 }}>
        <Button onClick={() => manager.add({ title: 'House saved', description: 'Tyla Glas is now a top pick.' })}>
          Show toast
        </Button>
        <Button
          variant="danger"
          onClick={() => manager.add({
            title: 'Could not save the house',
            description: 'TypeError: Failed to fetch',
            type: 'error',
            priority: 'high',
            timeout: 0,
          })}
        >
          Show error
        </Button>
      </div>
    </ToastProvider>
  )
}

const meta = {
  title: 'Components/Toast',
  component: Demo,
} satisfies Meta<typeof Demo>

export default meta
type Story = StoryObj<typeof meta>

export const ShowsAndCloses: Story = {
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Show toast' }))
    const toast = await screen.findByRole('dialog', { name: 'House saved' })
    await expect(toast).toHaveAccessibleDescription('Tyla Glas is now a top pick.')
  },
}

export const ErrorStaysUntilClosed: Story = {
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Show error' }))
    // Base UI announces a high-priority toast through a hidden alert with its title and description.
    // The visible toast is hidden from screen readers until the toast region has focus (F6).
    const alert = await screen.findByRole('alert')
    await expect(alert).toHaveTextContent('Could not save the house')
    await expect(alert).toHaveTextContent('TypeError: Failed to fetch')

    await userEvent.click(screen.getByLabelText('Close'))
    await waitFor(() => expect(screen.queryByText('Could not save the house')).not.toBeInTheDocument())
  },
}
