import type { Meta, StoryObj } from '@storybook/react-vite'
import { Input, Label } from '../index'

const meta = {
  title: 'Components/Label',
  component: Label,
} satisfies Meta<typeof Label>

export default meta
type Story = StoryObj<typeof meta>

export const ForInput: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 8, width: 240 }}>
      <Label htmlFor="price">Price</Label>
      <Input id="price" type="number" />
    </div>
  ),
}
