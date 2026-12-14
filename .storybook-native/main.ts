import type { StorybookConfig } from '@storybook/html-vite'

// The Storybook of the native API (D-09). Its stories are `*.stories.ts`, and
// native-visual/visual.test.ts globs the same story files. Its MDX pages are in this folder.
const config: StorybookConfig = {
  stories: ['../src/**/*.stories.ts', './*.stories.ts', './*.mdx'],
  addons: ['@storybook/addon-docs', '@storybook/addon-a11y', '@storybook/addon-vitest'],
  framework: {
    name: '@storybook/html-vite',
    options: {},
  },
}

export default config
