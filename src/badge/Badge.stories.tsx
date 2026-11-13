import type { Meta, StoryObj } from '@storybook/react-vite'
import { Badge } from '../index'

const meta = {
  title: 'Components/Badge',
  component: Badge,
  args: { children: '3' },
} satisfies Meta<typeof Badge>

export default meta
type Story = StoryObj<typeof meta>

export const Neutral: Story = {}

export const Accent: Story = { args: { variant: 'accent', children: 'New' } }
