import type { Meta, StoryObj } from '@storybook/html-vite'

const meta = {
  title: 'Components/Label',
} satisfies Meta

export default meta
type Story = StoryObj

export const ForInput: Story = {
  render: () => `
    <div style="display: grid; gap: 8px; width: 240px">
      <label class="y2-label" for="price">Price</label>
      <input class="y2-input" id="price" type="number">
    </div>`,
}
