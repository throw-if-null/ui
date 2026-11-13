import { useRef } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, userEvent } from 'storybook/test'
import { Button, Input, InputGroup, Label } from '../index'

const meta = {
  title: 'Components/Input',
  component: Input,
} satisfies Meta<typeof Input>

export default meta
type Story = StoryObj<typeof meta>

export const WithLabel: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 8, width: 280 }}>
      <Label htmlFor="name">Name</Label>
      <Input id="name" placeholder="id_name" />
    </div>
  ),
  play: async ({ canvas }) => {
    const input = canvas.getByLabelText('Name')
    await userEvent.type(input, 'Red house')
    await expect(input).toHaveValue('Red house')
  },
}

export const Disabled: Story = {
  render: () => <Input aria-label="Name" disabled defaultValue="Red house" style={{ width: 280 }} />,
}

export const SearchWithIcon: Story = {
  render: () => (
    <InputGroup icon={<SearchGlyph />} style={{ width: 280 }}>
      <Input aria-label="Search location" placeholder="Search..." />
    </InputGroup>
  ),
}

function RefDemo() {
  const ref = useRef<HTMLInputElement>(null)
  return (
    <div style={{ display: 'flex', gap: 8 }}>
      <Input ref={ref} aria-label="Name" />
      <Button onClick={() => ref.current?.focus()}>Focus input</Button>
    </div>
  )
}

export const ForwardsRef: Story = {
  render: () => <RefDemo />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Focus input' }))
    await expect(canvas.getByLabelText('Name')).toHaveFocus()
  },
}

function SearchGlyph() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="7" cy="7" r="4.5" />
      <path d="M10.5 10.5L14 14" />
    </svg>
  )
}
