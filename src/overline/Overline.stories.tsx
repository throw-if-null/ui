import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect } from 'storybook/test'
import { Overline, Text } from '../index'

const meta = {
  title: 'Components/Overline',
  component: Overline,
  args: { children: 'Status' },
} satisfies Meta<typeof Overline>

export default meta
type Story = StoryObj<typeof meta>

export const AboveAValue: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 4 }}>
      <Overline>Price</Overline>
      <Text>2 500 000 kr</Text>
    </div>
  ),
}

export const AsSectionHeading: Story = {
  render: () => <Overline as="h3">Display</Overline>,
  play: async ({ canvas }) => {
    const heading = canvas.getByRole('heading', { level: 3, name: 'Display' })
    await expect(getComputedStyle(heading).textTransform).toBe('uppercase')
  },
}
