import type { Meta, StoryObj } from '@storybook/html-vite'
import { expect, userEvent } from 'storybook/test'

const meta = {
  title: 'Components/Input',
} satisfies Meta

export default meta
type Story = StoryObj

export const WithLabel: Story = {
  render: () => `
    <div style="display: grid; gap: 8px; width: 280px">
      <label class="ui-label" for="name">Name</label>
      <input class="ui-input" id="name" placeholder="id_name">
    </div>`,
  play: async ({ canvas }) => {
    const input = canvas.getByLabelText('Name')
    await userEvent.type(input, 'Red house')
    await expect(input).toHaveValue('Red house')
  },
}

export const Disabled: Story = {
  render: () => '<input class="ui-input" aria-label="Name" disabled value="Red house" style="width: 280px">',
  play: async ({ canvas }) => {
    const input = canvas.getByLabelText('Name')
    await expect(input).toBeDisabled()
    await expect(getComputedStyle(input).opacity).toBe('0.5')
    await expect(getComputedStyle(input).cursor).toBe('not-allowed')
    input.focus()
    await expect(input).not.toHaveFocus()
    await userEvent.tab()
    await expect(input).not.toHaveFocus()
  },
}
