import type { Decorator, Preview } from '@storybook/html-vite'
import '../src/styles.css'
import { retroPalettes } from '../src/themes/palettes'

// The theme goes on <html>, as README tells consumers to put it, so that the root styling of
// tokens.css (page background, text color and font) and every element in <body> follow it.
const withTheme: Decorator = (story, context) => {
  const root = document.documentElement
  root.dataset.theme = context.globals.theme as string
  root.dataset.palette = context.globals.palette as string
  root.dataset.mode = context.globals.mode as string
  return story()
}

const preview: Preview = {
  decorators: [withTheme],
  globalTypes: {
    theme: {
      description: 'Theme',
      toolbar: {
        title: 'Theme',
        icon: 'paintbrush',
        items: [
          { value: 'default', title: 'Default' },
          { value: 'retro', title: 'Retro' },
        ],
        dynamicTitle: true,
      },
    },
    palette: {
      description: 'Palette of the retro theme',
      toolbar: {
        title: 'Palette',
        icon: 'circlehollow',
        items: retroPalettes.map(p => ({ value: p, title: p[0].toUpperCase() + p.slice(1) })),
        dynamicTitle: true,
      },
    },
    mode: {
      description: 'Color mode of the retro theme',
      toolbar: {
        title: 'Mode',
        icon: 'mirror',
        items: [
          { value: 'light', title: 'Light' },
          { value: 'dark', title: 'Dark' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { theme: 'retro', palette: 'teal', mode: 'light' },
  parameters: {
    layout: 'centered',
    // Accessibility violations fail the story's test. The check covers <body>, so elements outside
    // the story's root are checked too.
    a11y: { test: 'error', context: 'body' },
  },
}

export default preview
