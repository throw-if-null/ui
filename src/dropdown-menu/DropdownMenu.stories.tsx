import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, screen, userEvent, waitFor } from 'storybook/test'
import {
  Button, DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuRadioGroup, DropdownMenuRadioItem,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from '../index'

function CountryMenu({ onAdd }: { onAdd: () => void }) {
  const [country, setCountry] = useState('Sweden')
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="ghost" />}>{country}</DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuRadioGroup value={country} onValueChange={value => setCountry(value as string)}>
          <DropdownMenuRadioItem value="Sweden">Sweden</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="United Kingdom">United Kingdom</DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={onAdd}>Add country…</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

const meta = {
  title: 'Components/DropdownMenu',
  component: CountryMenu,
  args: { onAdd: fn() },
} satisfies Meta<typeof CountryMenu>

export default meta
type Story = StoryObj<typeof meta>

export const RadioItemSelectsAndCloses: Story = {
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Sweden' }))
    await userEvent.click(await screen.findByRole('menuitemradio', { name: 'United Kingdom' }))
    await waitFor(() => expect(screen.queryByRole('menu')).not.toBeInTheDocument())
    await expect(canvas.getByRole('button', { name: 'United Kingdom' })).toBeInTheDocument()

    await userEvent.click(canvas.getByRole('button', { name: 'United Kingdom' }))
    await expect(await screen.findByRole('menu')).toBeInTheDocument()
  },
}

export const ItemRunsAndCloses: Story = {
  play: async ({ args, canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Sweden' }))
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Add country…' }))
    await expect(args.onAdd).toHaveBeenCalledOnce()
    await waitFor(() => expect(screen.queryByRole('menu')).not.toBeInTheDocument())
  },
}
