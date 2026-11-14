import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect } from 'storybook/test'
import { Text } from '../index'

const meta = {
  title: 'Components/Text',
  component: Text,
  args: { children: 'Bid placed · 2 500 000 kr' },
  argTypes: {
    size: { control: 'inline-radio', options: ['xs', 'sm', 'md'] },
    tone: { control: 'inline-radio', options: ['default', 'muted'] },
  },
} satisfies Meta<typeof Text>

export default meta
type Story = StoryObj<typeof meta>

export const Sizes: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 8 }}>
      <Text size="md">Medium body text</Text>
      <Text>Small body text</Text>
      <Text size="xs">Extra small text</Text>
      <Text tone="muted">Muted text for hints and empty states</Text>
      <Text as="span" size="xs" tone="muted">Muted caption as a span</Text>
    </div>
  ),
  play: async ({ canvas }) => {
    const span = canvas.getByText('Muted caption as a span')
    await expect(span.tagName).toBe('SPAN')
    await expect(getComputedStyle(span).marginTop).toBe('0px')
  },
}
