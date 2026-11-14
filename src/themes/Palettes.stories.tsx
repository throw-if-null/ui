import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect } from 'storybook/test'
import { Badge, Button, Input, InputGroup, Text, Toggle, Window, retroPalettes, type ColorMode } from '../index'

const modes: ColorMode[] = ['light', 'dark']

function SearchGlyph() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="7" cy="7" r="4.5" />
      <path d="M10.5 10.5L14 14" />
    </svg>
  )
}

// Every retro palette in both modes, each in its own scope. The a11y check covers the rendered
// text; the play function also checks token pairs that need a hover or focus state to render.
function AllPalettes() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 300px)', gap: 16 }}>
      {retroPalettes.flatMap(palette => modes.map(mode => (
        <div
          key={`${palette}-${mode}`}
          data-theme="retro"
          data-palette={palette}
          data-mode={mode}
          data-testid={`${palette}-${mode}`}
          style={{ padding: 12, background: 'var(--ui-color-bg)' }}
        >
          <Window title={`${palette} ${mode}`}>
            <div style={{ display: 'grid', gap: 8 }}>
              <Text>Body text</Text>
              <Text tone="muted">Muted text</Text>
              <div style={{ padding: 4, background: 'var(--ui-color-highlight)', color: 'var(--ui-color-highlight-text)' }}>
                <Text as="span">Selected row</Text> <Text as="span" tone="muted">muted</Text>
              </div>
              <InputGroup icon={<SearchGlyph />}>
                <Input aria-label={`Search ${palette} ${mode}`} placeholder="Search location..." />
              </InputGroup>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                <Button variant="primary" size="sm">Save</Button>
                <Button size="sm">Cancel</Button>
                <Button variant="danger" size="sm">Delete</Button>
                <Toggle variant="secondary" size="sm" defaultPressed>Pressed</Toggle>
                <Badge variant="accent">3</Badge>
              </div>
            </div>
          </Window>
        </div>
      )))}
    </div>
  )
}

const meta = {
  title: 'Foundations/Palettes',
  component: AllPalettes,
  parameters: { layout: 'padded' },
} satisfies Meta<typeof AllPalettes>

export default meta
type Story = StoryObj<typeof meta>

// Resolves a color token to rgb through a probe element, so any CSS color syntax works.
function resolve(scope: HTMLElement, token: string): number[] {
  const probe = document.createElement('span')
  probe.style.color = `var(${token})`
  scope.append(probe)
  const rgb = getComputedStyle(probe).color.match(/[\d.]+/g)!.slice(0, 3).map(Number)
  probe.remove()
  return rgb
}

function luminance([r, g, b]: number[]) {
  const [R, G, B] = [r, g, b].map(c => c / 255).map(c => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  return 0.2126 * R + 0.7152 * G + 0.0722 * B
}

function contrast(a: number[], b: number[]) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

const surfaces = ['bg', 'surface', 'surface-raised', 'surface-sunken', 'surface-hover']
const pairs: Array<[string, string, number]> = [
  ...surfaces.flatMap(s => [['text', s, 4.5], ['text-muted', s, 4.5]] as Array<[string, string, number]>),
  ['highlight-text', 'highlight', 4.5],
  ['text-muted', 'highlight', 4.5],
  ['accent-text', 'accent', 4.5],
  ['accent-text', 'accent-hover', 4.5],
  ['danger-text', 'danger', 4.5],
  ['danger-text', 'danger-hover', 4.5],
  ['titlebar-text', 'titlebar', 4.5],
  ['tooltip-text', 'tooltip', 4.5],
  ...['bg', 'surface', 'surface-sunken'].flatMap(s => [['border', s, 3], ['focus', s, 3]] as Array<[string, string, number]>),
]

export const AllPalettesAndModes: Story = {
  play: async ({ canvas }) => {
    const failures: string[] = []
    for (const palette of retroPalettes) {
      for (const mode of modes) {
        const scope = canvas.getByTestId(`${palette}-${mode}`)
        for (const [fg, bg, min] of pairs) {
          const ratio = contrast(resolve(scope, `--ui-color-${fg}`), resolve(scope, `--ui-color-${bg}`))
          if (ratio < min) failures.push(`${palette} ${mode}: ${fg} on ${bg} is ${ratio.toFixed(2)}, needs ${min}`)
        }
      }
    }
    await expect(failures).toEqual([])
  },
}

export const PalettesDiffer: Story = {
  play: async ({ canvas }) => {
    const titlebars = retroPalettes.map(p => resolve(canvas.getByTestId(`${p}-light`), '--ui-color-titlebar').join())
    await expect(new Set(titlebars).size).toBe(retroPalettes.length)
    const light = resolve(canvas.getByTestId('teal-light'), '--ui-color-surface')
    const dark = resolve(canvas.getByTestId('teal-dark'), '--ui-color-surface')
    await expect(luminance(dark)).toBeLessThan(luminance(light))
  },
}
