import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, screen, userEvent, waitFor } from 'storybook/test'
import {
  Button, DockedPanel, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Text, type DockedPanelProps,
} from '../index'

const LINES = Array.from({ length: 30 }, (_, i) => <Text key={i}>Log entry {i + 1}</Text>)

// The panel in a 320px high row, next to the content it is docked beside.
function Layout(props: DockedPanelProps) {
  return (
    <div style={{ display: 'flex', flexDirection: props.side === 'right' ? 'row-reverse' : 'row', height: 320 }}>
      <DockedPanel {...props} style={{ width: 280 }} />
      <div style={{ flex: 1, padding: 16 }}>Map</div>
    </div>
  )
}

const meta = {
  title: 'Components/DockedPanel',
  component: DockedPanel,
  render: Layout,
  args: { title: 'House 2', children: LINES },
} satisfies Meta<typeof DockedPanel>

export default meta
type Story = StoryObj<typeof meta>

export const Left: Story = {
  play: async ({ canvas }) => {
    // The content is taller than the row, so the body scrolls instead of growing the panel.
    const panel = canvas.getByRole('region', { name: 'House 2' })
    await expect(panel.getBoundingClientRect().height).toBe(320)
  },
}

export const Right: Story = { args: { side: 'right' } }

export const ClosesWithButtonAndEscape: Story = {
  args: { onClose: fn(), children: <Button>Inside</Button> },
  play: async ({ args, canvas }) => {
    // The close button takes the title bar's text color, not the page's.
    const close = canvas.getByRole('button', { name: 'Close' })
    await expect(getComputedStyle(close).color).toBe(getComputedStyle(canvas.getByText('House 2')).color)

    await userEvent.click(close)
    await expect(args.onClose).toHaveBeenCalledOnce()

    canvas.getByRole('button', { name: 'Inside' }).focus()
    await userEvent.keyboard('{Escape}')
    await expect(args.onClose).toHaveBeenCalledTimes(2)
  },
}

export const EscapeInPopupClosesPopupOnly: Story = {
  args: {
    onClose: fn(),
    children: (
      <Select items={{ gb: 'United Kingdom', se: 'Sweden' }} defaultValue="gb">
        <SelectTrigger aria-label="Country">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="gb">United Kingdom</SelectItem>
          <SelectItem value="se">Sweden</SelectItem>
        </SelectContent>
      </Select>
    ),
  },
  play: async ({ args, canvas }) => {
    await userEvent.click(canvas.getByRole('combobox', { name: 'Country' }))
    await screen.findByRole('listbox')
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('listbox')).not.toBeInTheDocument())
    await expect(args.onClose).not.toHaveBeenCalled()
  },
}
