import type { Meta, StoryObj } from '@storybook/html-vite'
import { expect } from 'storybook/test'
import { retroPalettes, type ColorMode, type RetroPalette } from '../native.js'

const modes: ColorMode[] = ['light', 'dark']

const searchGlyph = `<svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2">
  <circle cx="7" cy="7" r="4.5"></circle>
  <path d="M10.5 10.5L14 14"></path>
</svg>`

// The markup that the legacy story renders (docs/migration/dom-baseline/foundations-palettes.html),
// without what Base UI adds: no tabindex or generated id, and aria-pressed instead of data-pressed.
// The buttons other than the toggle have Button's native markup, which leaves out default values.
function scope(palette: RetroPalette, mode: ColorMode): string {
  const titleId = `palettes-${palette}-${mode}-title`
  return `
    <div data-theme="retro" data-palette="${palette}" data-mode="${mode}" data-testid="${palette}-${mode}" style="padding: 12px; background: var(--ui-color-bg)">
      <section class="ui-chrome ui-window" aria-labelledby="${titleId}">
        <div class="ui-chrome-titlebar">
          <span class="ui-chrome-title" id="${titleId}">${palette} ${mode}</span>
        </div>
        <div class="ui-window-body">
          <div style="display: grid; gap: 8px">
            <p class="ui-text" data-size="sm" data-tone="default">Body text</p>
            <p class="ui-text" data-size="sm" data-tone="muted">Muted text</p>
            <div style="padding: 4px; background: var(--ui-color-highlight); color: var(--ui-color-highlight-text)">
              <span class="ui-text" data-size="sm" data-tone="default">Selected row</span> <span class="ui-text" data-size="sm" data-tone="muted">muted</span>
            </div>
            <div class="ui-input-group">
              <span class="ui-input-group-icon" aria-hidden="true">${searchGlyph}</span>
              <input class="ui-input" aria-label="Search ${palette} ${mode}" placeholder="Search location...">
            </div>
            <div style="display: flex; flex-wrap: wrap; gap: 6px">
              <button type="button" class="ui-button" data-variant="primary" data-size="sm">Save</button>
              <button type="button" class="ui-button" data-size="sm">Cancel</button>
              <button type="button" class="ui-button" data-variant="danger" data-size="sm">Delete</button>
              <button type="button" class="ui-button ui-toggle" data-variant="secondary" data-size="sm" aria-pressed="true">Pressed</button>
              <span class="ui-badge" data-variant="accent">3</span>
            </div>
          </div>
        </div>
      </section>
    </div>`
}

// Every retro palette in both modes, each in its own scope. The a11y check covers the rendered
// text; the play function also checks token pairs that need a hover or focus state to render.
const allPalettes = () => `
  <div style="display: grid; grid-template-columns: repeat(2, 300px); gap: 16px">
    ${retroPalettes.flatMap(palette => modes.map(mode => scope(palette, mode))).join('')}
  </div>`

const meta = {
  title: 'Foundations/Palettes',
  render: allPalettes,
  parameters: { layout: 'padded' },
} satisfies Meta

export default meta
type Story = StoryObj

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
