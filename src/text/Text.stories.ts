import type { Meta, StoryObj } from '@storybook/html-vite'
import { expect } from 'storybook/test'

const meta = {
  title: 'Components/Text',
} satisfies Meta

export default meta
type Story = StoryObj

export const Sizes: Story = {
  render: () => `
    <div style="display: grid; gap: 8px">
      <p class="ui-text" data-size="md">Medium body text</p>
      <p class="ui-text">Small body text</p>
      <p class="ui-text" data-size="xs">Extra small text</p>
      <p class="ui-text" data-tone="muted">Muted text for hints and empty states</p>
      <span class="ui-text" data-size="xs" data-tone="muted">Muted caption as a span</span>
    </div>`,
  play: async ({ canvas, step }) => {
    await step('text-element-and-margin: the muted xs span is a SPAN with zero top margin', async () => {
      const span = canvas.getByText('Muted caption as a span')
      await expect(span.tagName).toBe('SPAN')
      await expect(getComputedStyle(span).marginTop).toBe('0px')
    })
  },
}
