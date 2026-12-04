import type { Meta, StoryObj } from '@storybook/html-vite'
import { expect } from 'storybook/test'

// The same components render in two theme scopes on one page. Each scope must take only its own
// theme: the package keeps no global state that one scope could leak into the other. The markup is
// what the legacy story renders (docs/migration/dom-baseline/foundations-themes.html), without the
// tabindex and generated ids that Base UI adds. The buttons have Button's native markup, which
// leaves out default values.
const twoScopes = () => `
  <div style="display: flex; gap: 24px">
    ${(['default', 'retro'] as const).map(theme => `
      <div data-theme="${theme}" style="padding: 16px; background: var(--ui-color-bg)">
        <section class="ui-chrome ui-window" aria-labelledby="themes-${theme}-title" style="width: 220px">
          <div class="ui-chrome-titlebar">
            <span class="ui-chrome-title" id="themes-${theme}-title">${theme} theme</span>
          </div>
          <div class="ui-window-body">
            <button type="button" class="ui-button" data-variant="primary">${theme}</button>
          </div>
        </section>
      </div>`).join('')}
  </div>`

const meta = {
  title: 'Foundations/Themes',
  render: twoScopes,
} satisfies Meta

export default meta
type Story = StoryObj

export const ScopesAreIndependent: Story = {
  play: async ({ canvas }) => {
    const defaultButton = getComputedStyle(canvas.getByRole('button', { name: 'default' }))
    const retroButton = getComputedStyle(canvas.getByRole('button', { name: 'retro' }))

    await expect(defaultButton.borderTopWidth).toBe('1px')
    await expect(retroButton.borderTopWidth).toBe('2px')
    await expect(defaultButton.fontFamily).not.toContain('Space Mono')
    await expect(retroButton.fontFamily).toContain('Space Mono')
    await expect(retroButton.backgroundColor).not.toBe(defaultButton.backgroundColor)
  },
}
