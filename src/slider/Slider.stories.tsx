import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, userEvent } from 'storybook/test'
import { Slider } from '../index'

const meta = {
  title: 'Components/Slider',
  component: Slider,
  args: { thumbLabel: 'Opacity', defaultValue: [60], style: { width: 240 } },
} satisfies Meta<typeof Slider>

export default meta
type Story = StoryObj<typeof meta>

export const KeyboardStep: Story = {
  play: async ({ canvas }) => {
    const thumb = canvas.getByRole('slider', { name: 'Opacity' })
    await userEvent.click(thumb)
    await userEvent.keyboard('{ArrowRight}')
    await expect(thumb).toHaveAttribute('aria-valuenow', '61')
  },
}

export const Disabled: Story = { args: { disabled: true } }
