import type { Meta, StoryObj } from '@storybook/html-vite'
import { expect } from 'storybook/test'

// Tests the theme toolbar of preview.ts. It renders only text, so that its screenshots show the
// root styling of each theme.
const meta: Meta = {
  title: 'Harness/Theme toolbar',
  render: () => {
    const text = document.createElement('p')
    text.textContent = 'The toolbar sets data-theme, data-palette and data-mode on the html element.'
    return text
  },
}

export default meta

export const SetsThemeAttributes: StoryObj = {
  play: async ({ globals }) => {
    const root = document.documentElement
    await expect(root).toHaveAttribute('data-theme', globals.theme)
    await expect(root).toHaveAttribute('data-palette', globals.palette)
    await expect(root).toHaveAttribute('data-mode', globals.mode)
  },
}
