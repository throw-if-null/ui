import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect } from 'storybook/test'
import { Button, Window } from '../index'

// The same components render in two theme scopes on one page. Each scope must take only its own
// theme: the package keeps no global state that one scope could leak into the other.
function TwoScopes() {
  return (
    <div style={{ display: 'flex', gap: 24 }}>
      {(['default', 'retro'] as const).map(theme => (
        <div key={theme} data-theme={theme} style={{ padding: 16, background: 'var(--ui-color-bg)' }}>
          <Window title={`${theme} theme`} style={{ width: 220 }}>
            <Button variant="primary">{theme}</Button>
          </Window>
        </div>
      ))}
    </div>
  )
}

const meta = {
  title: 'Foundations/Themes',
  component: TwoScopes,
} satisfies Meta<typeof TwoScopes>

export default meta
type Story = StoryObj<typeof meta>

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
