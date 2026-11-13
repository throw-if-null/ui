import type { Meta, StoryObj } from '@storybook/react-vite'
import { Label, Textarea } from '../index'

const meta = {
  title: 'Components/Textarea',
  component: Textarea,
} satisfies Meta<typeof Textarea>

export default meta
type Story = StoryObj<typeof meta>

export const WithLabel: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 8, width: 320 }}>
      <Label htmlFor="notes">Notes</Label>
      <Textarea id="notes" placeholder="First impressions, questions..." />
    </div>
  ),
}
