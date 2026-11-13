import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, screen, userEvent, waitFor } from 'storybook/test'
import { Label, Select, SelectContent, SelectItem, SelectSeparator, SelectTrigger, SelectValue } from '../index'

const COUNTRIES = { SE: 'Sweden', GB: 'United Kingdom', FI: 'Finland' }

function CountrySelect() {
  const [value, setValue] = useState<string | null>('SE')
  return (
    <div style={{ display: 'grid', gap: 8, width: 240 }}>
      <Label id="country-label">Default country</Label>
      <Select items={{ last: 'Last used', ...COUNTRIES }} value={value} onValueChange={setValue}>
        <SelectTrigger aria-labelledby="country-label">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="last">Last used</SelectItem>
          <SelectSeparator />
          {Object.entries(COUNTRIES).map(([code, name]) => (
            <SelectItem key={code} value={code}>{name}</SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}

const meta = {
  title: 'Components/Select',
  component: CountrySelect,
} satisfies Meta<typeof CountrySelect>

export default meta
type Story = StoryObj<typeof meta>

export const SelectsAndShowsLabel: Story = {
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole('combobox', { name: 'Default country' })
    await expect(trigger).toHaveTextContent('Sweden')

    await userEvent.click(trigger)
    await userEvent.click(await screen.findByRole('option', { name: 'United Kingdom' }))
    await waitFor(() => expect(screen.queryByRole('listbox')).not.toBeInTheDocument())
    await expect(trigger).toHaveTextContent('United Kingdom')
  },
}
