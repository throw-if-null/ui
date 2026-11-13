import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, screen, userEvent, waitFor } from 'storybook/test'
import {
  Button, Label, Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger,
  Slider,
} from '../index'

function SettingsSheet({ side, defaultOpen }: { side?: 'left' | 'right'; defaultOpen?: boolean }) {
  return (
    <Sheet defaultOpen={defaultOpen}>
      <SheetTrigger render={<Button />}>Open settings</SheetTrigger>
      <SheetContent side={side}>
        <SheetHeader>
          <SheetTitle>Settings</SheetTitle>
        </SheetHeader>
        <SheetDescription>Display preferences for this browser.</SheetDescription>
        <div style={{ display: 'grid', gap: 8, padding: 16 }}>
          <Label>Pin detail opacity</Label>
          <Slider thumbLabel="Pin detail opacity" defaultValue={[80]} />
        </div>
        <SheetFooter>
          <Button variant="primary">Done</Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}

const meta = {
  title: 'Components/Sheet',
  component: SettingsSheet,
} satisfies Meta<typeof SettingsSheet>

export default meta
type Story = StoryObj<typeof meta>

export const OpenRight: Story = { args: { defaultOpen: true, side: 'right' } }

export const OpenLeft: Story = { args: { defaultOpen: true, side: 'left' } }

export const OpensAndCloses: Story = {
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Open settings' }))
    await screen.findByRole('dialog', { name: 'Settings' })
    await userEvent.click(screen.getByRole('button', { name: 'Close' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  },
}
