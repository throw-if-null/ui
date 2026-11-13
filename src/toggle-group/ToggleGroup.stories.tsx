import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, userEvent } from 'storybook/test'
import { Toggle, ToggleGroup } from '../index'

function StatusPicker() {
  const [value, setValue] = useState<string[]>(['new'])
  return (
    <ToggleGroup aria-label="Status" value={value} onValueChange={setValue} style={{ width: 320 }}>
      {['New', 'Contacted', 'Bid placed', 'Sold / gone'].map(label => (
        <Toggle key={label} variant="secondary" size="sm" value={label.toLowerCase()}>{label}</Toggle>
      ))}
    </ToggleGroup>
  )
}

const meta = {
  title: 'Components/ToggleGroup',
  component: StatusPicker,
} satisfies Meta<typeof StatusPicker>

export default meta
type Story = StoryObj<typeof meta>

export const SingleSelection: Story = {
  play: async ({ canvas }) => {
    const newToggle = canvas.getByRole('button', { name: 'New' })
    const contacted = canvas.getByRole('button', { name: 'Contacted' })
    await expect(newToggle).toHaveAttribute('aria-pressed', 'true')

    await userEvent.click(contacted)
    await expect(contacted).toHaveAttribute('aria-pressed', 'true')
    await expect(newToggle).toHaveAttribute('aria-pressed', 'false')
  },
}
