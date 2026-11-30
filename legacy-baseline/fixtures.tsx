import { useState } from 'react'
import type { StoryObj } from '@storybook/react-vite'
import {
  Button, DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, Select, SelectContent, SelectItem,
  SelectTrigger, SelectValue, Toggle, ToggleGroup, Toolbar, ToolbarButton,
} from '../src/index'

export interface Fixture {
  /** The title of the family whose baseline file holds the fixture. */
  title: string
  exportName: string
  story: StoryObj
}

// roach wraps a hidden file input in `<Button nativeButton={false} render={<label />}>`. A hidden
// checkbox stands in for the file input, because activating a file input opens a file chooser. The
// output counts the activations that reach the input.
function LabelButton({ disabled }: { disabled?: boolean }) {
  const [activations, setActivations] = useState(0)
  return (
    <div style={{ display: 'grid', gap: 8, justifyItems: 'start' }}>
      <Button nativeButton={false} render={<label />} disabled={disabled}>
        Import
        <input type="checkbox" hidden onChange={() => setActivations(n => n + 1)} />
      </Button>
      <output>Activations: {activations}</output>
    </div>
  )
}

// roach's zoom toolbar: ghost buttons, one of them disabled. The output counts zoom-out clicks.
function ZoomToolbar() {
  const [clicks, setClicks] = useState(0)
  return (
    <div style={{ display: 'grid', gap: 8, justifyItems: 'start' }}>
      <Toolbar aria-label="Zoom">
        <ToolbarButton render={<Button variant="ghost" size="sm" />}>Zoom in</ToolbarButton>
        <ToolbarButton render={<Button variant="ghost" size="sm" />} disabled onClick={() => setClicks(n => n + 1)}>
          Zoom out
        </ToolbarButton>
        <ToolbarButton render={<Button variant="ghost" size="sm" />}>Reset</ToolbarButton>
      </Toolbar>
      <output>Zoom out clicks: {clicks}</output>
    </div>
  )
}

// The second toggle starts pressed, so the capture shows whether the tab stop is the first toggle
// or the pressed one.
function Country(props: { disabled?: boolean; disabledItem?: boolean }) {
  return (
    <Select items={{ gb: 'United Kingdom', se: 'Sweden', fi: 'Finland' }} defaultValue="gb" disabled={props.disabled}>
      <SelectTrigger aria-label="Country">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="gb">United Kingdom</SelectItem>
        <SelectItem value="se" disabled={props.disabledItem}>Sweden</SelectItem>
        <SelectItem value="fi">Finland</SelectItem>
      </SelectContent>
    </Select>
  )
}

function Layers(props: { multiple?: boolean; disabled?: boolean }) {
  return (
    <ToggleGroup aria-label="Layers" defaultValue={['areas']} {...props}>
      <Toggle variant="secondary" size="sm" value="pins">Pins</Toggle>
      <Toggle variant="secondary" size="sm" value="areas">Areas</Toggle>
    </ToggleGroup>
  )
}

/** Usages that the inventory asks about and that no story renders. */
export const fixtures: Fixture[] = [
  { title: 'Components/Button', exportName: 'LabelAsButton', story: { render: () => <LabelButton /> } },
  { title: 'Components/Button', exportName: 'LabelAsButtonDisabled', story: { render: () => <LabelButton disabled /> } },
  {
    title: 'Components/DropdownMenu',
    exportName: 'DisabledItem',
    story: {
      render: () => (
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button variant="ghost" />}>Actions</DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem>Rename</DropdownMenuItem>
            <DropdownMenuItem disabled>Archive</DropdownMenuItem>
            <DropdownMenuItem>Delete</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  },
  { title: 'Components/Select', exportName: 'Disabled', story: { render: () => <Country disabled /> } },
  { title: 'Components/Select', exportName: 'DisabledItem', story: { render: () => <Country disabledItem /> } },
  {
    title: 'Components/Select',
    exportName: 'Placeholder',
    story: {
      render: () => (
        <Select items={{ gb: 'United Kingdom', se: 'Sweden' }}>
          <SelectTrigger aria-label="Country">
            <SelectValue placeholder="Choose a country" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="gb">United Kingdom</SelectItem>
            <SelectItem value="se">Sweden</SelectItem>
          </SelectContent>
        </Select>
      ),
    },
  },
  { title: 'Components/ToggleGroup', exportName: 'Multiple', story: { render: () => <Layers multiple /> } },
  { title: 'Components/ToggleGroup', exportName: 'Disabled', story: { render: () => <Layers disabled /> } },
  { title: 'Components/Toolbar', exportName: 'DisabledItem', story: { render: () => <ZoomToolbar /> } },
]
