import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, userEvent } from 'storybook/test'
import { Toggle } from '../index'

const meta = {
  title: 'Components/Toggle',
  component: Toggle,
  args: {
    size: 'icon',
    'aria-label': 'Favorites only',
    onPressedChange: fn(),
    children: (
      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
        <path d="M8 1.5l1.9 4 4.3.5-3.2 3 .9 4.3L8 11.1l-3.9 2.2.9-4.3-3.2-3 4.3-.5z" />
      </svg>
    ),
  },
  argTypes: { variant: { control: 'inline-radio', options: ['ghost', 'secondary'] } },
} satisfies Meta<typeof Toggle>

export default meta
type Story = StoryObj<typeof meta>

export const Ghost: Story = {
  play: async ({ args, canvas }) => {
    const toggle = canvas.getByRole('button', { name: 'Favorites only' })
    await expect(toggle).toHaveAttribute('aria-pressed', 'false')
    await userEvent.click(toggle)
    await expect(toggle).toHaveAttribute('aria-pressed', 'true')
    await expect(args.onPressedChange).toHaveBeenCalledWith(true, expect.anything())
  },
}

export const SecondaryPressed: Story = {
  args: { variant: 'secondary', defaultPressed: true, size: 'md', children: 'Hide sold', 'aria-label': undefined },
}
