import type { StorybookConfig } from '@storybook/html-vite'

// The framework-free Storybook (D-09). Its stories are `*.stories.ts`, so the React Storybook in
// .storybook/, which loads `*.stories.tsx`, never renders them. native-visual/visual.test.ts globs
// the same story files. Its MDX pages are in this folder, because the React Storybook loads every
// MDX file in src/.
const config: StorybookConfig = {
  stories: ['../src/**/*.stories.ts', './*.stories.ts', './*.mdx'],
  addons: ['@storybook/addon-docs', '@storybook/addon-a11y', '@storybook/addon-vitest'],
  framework: {
    name: '@storybook/html-vite',
    // Without a path, Storybook loads vite.config.ts, whose React plugin adds React Fast Refresh to
    // the preview. The native build's config adds no plugin, and Storybook uses none of its `build`
    // options.
    options: { builder: { viteConfigPath: 'vite.native.config.ts' } },
  },
}

export default config
