import type { Meta, StoryObj } from '@storybook/react-vite'
import { Separator } from '../index'

const meta = {
  title: 'Components/Separator',
  component: Separator,
} satisfies Meta<typeof Separator>

export default meta
type Story = StoryObj<typeof meta>

export const Horizontal: Story = {
  render: () => (
    <div style={{ width: 240 }}>
      <p>Status</p>
      <Separator />
      <p>Notes</p>
    </div>
  ),
}

export const Vertical: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 12, height: 24 }}>
      <span>Areas</span>
      <Separator orientation="vertical" />
      <span>Houses</span>
    </div>
  ),
}
