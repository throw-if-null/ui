import type { Meta, StoryObj } from '@storybook/react-vite'
import { ScrollArea } from '../index'

const meta = {
  title: 'Components/ScrollArea',
  component: ScrollArea,
} satisfies Meta<typeof ScrollArea>

export default meta
type Story = StoryObj<typeof meta>

export const LongList: Story = {
  render: () => (
    <ScrollArea style={{ height: 160, width: 240 }}>
      <ul style={{ margin: 0, padding: '0 16px' }}>
        {Array.from({ length: 30 }, (_, i) => <li key={i}>House {i + 1}</li>)}
      </ul>
    </ScrollArea>
  ),
}
