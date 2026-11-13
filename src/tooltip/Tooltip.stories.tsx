import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, screen, userEvent, waitFor } from 'storybook/test'
import { Button, Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../index'

function PinTooltip() {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger render={<Button size="icon" aria-label="Place pin" />}>
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M8 15s5-4.5 5-8.5a5 5 0 0 0-10 0C3 10.5 8 15 8 15z" />
          </svg>
        </TooltipTrigger>
        <TooltipContent>Place pin (P)</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}

const meta = {
  title: 'Components/Tooltip',
  component: PinTooltip,
} satisfies Meta<typeof PinTooltip>

export default meta
type Story = StoryObj<typeof meta>

export const ShowsOnHoverAndFocus: Story = {
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole('button', { name: 'Place pin' })
    await expect(canvas.getAllByRole('button')).toHaveLength(1)

    await userEvent.hover(trigger)
    await waitFor(() => expect(screen.getByText('Place pin (P)')).toBeVisible())
    await userEvent.unhover(trigger)
    await waitFor(() => expect(screen.queryByText('Place pin (P)')).not.toBeInTheDocument())

    await userEvent.tab()
    await expect(trigger).toHaveFocus()
    await waitFor(() => expect(screen.getByText('Place pin (P)')).toBeVisible())
  },
}
