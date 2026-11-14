import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, screen, userEvent, waitFor } from 'storybook/test'
import { Toggle, Toolbar, ToolbarButton, Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../index'

const PIN = (
  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z" />
    <circle cx="12" cy="10" r="2.5" />
  </svg>
)
const PENCIL = (
  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M4 20h4L19 9l-4-4L4 16v4z" />
  </svg>
)

// Map tools as roach uses them: each toggle is a toolbar button with a tooltip.
function MapTools({ orientation }: { orientation?: 'horizontal' | 'vertical' }) {
  const [pin, setPin] = useState(false)
  const [draw, setDraw] = useState(false)
  const tools = [
    { label: 'Place pin', hint: 'Place pin (P)', icon: PIN, pressed: pin, set: setPin },
    { label: 'Draw area', hint: 'Draw area (D)', icon: PENCIL, pressed: draw, set: setDraw },
  ]
  return (
    <TooltipProvider delay={0}>
      <Toolbar aria-label="Map tools" orientation={orientation}>
        {tools.map(t => (
          <Tooltip key={t.label}>
            <TooltipTrigger
              render={<ToolbarButton render={<Toggle size="icon" aria-label={t.label} pressed={t.pressed} onPressedChange={t.set} />} />}
            >
              {t.icon}
            </TooltipTrigger>
            <TooltipContent>{t.hint}</TooltipContent>
          </Tooltip>
        ))}
      </Toolbar>
    </TooltipProvider>
  )
}

const meta = {
  title: 'Components/Toolbar',
  component: MapTools,
} satisfies Meta<typeof MapTools>

export default meta
type Story = StoryObj<typeof meta>

export const Horizontal: Story = {}

export const Vertical: Story = { args: { orientation: 'vertical' } }

export const ArrowKeysTogglesAndTooltips: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('toolbar', { name: 'Map tools' })).toBeInTheDocument()
    const pin = canvas.getByRole('button', { name: 'Place pin' })
    const draw = canvas.getByRole('button', { name: 'Draw area' })

    await userEvent.click(pin)
    await expect(pin).toHaveAttribute('aria-pressed', 'true')
    await expect(draw).toHaveAttribute('aria-pressed', 'false')

    await userEvent.keyboard('{ArrowRight}')
    await expect(draw).toHaveFocus()
    await userEvent.keyboard('{ArrowLeft}')
    await expect(pin).toHaveFocus()

    await userEvent.hover(draw)
    await waitFor(() => expect(screen.getByText('Draw area (D)')).toBeVisible())
  },
}
