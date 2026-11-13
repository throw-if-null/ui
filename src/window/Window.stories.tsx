import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, userEvent } from 'storybook/test'
import { Button, Window } from '../index'

const meta = {
  title: 'Components/Window',
  component: Window,
  args: {
    title: 'Copy',
    children: <p style={{ margin: 0 }}>Copying 3 files…</p>,
    style: { width: 320 },
  },
} satisfies Meta<typeof Window>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('region', { name: 'Copy' })).toBeInTheDocument()
  },
}

export const Closable: Story = {
  args: { onClose: fn(), children: <Button variant="primary">Ok</Button> },
  play: async ({ args, canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Close' }))
    await expect(args.onClose).toHaveBeenCalledOnce()
  },
}
