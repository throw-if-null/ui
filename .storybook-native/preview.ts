import type { Decorator, Preview } from '@storybook/html-vite'
import '../src/styles.css'
import { retroPalettes } from '../src/index.js'

// The palette and mode go on <html>, as README tells consumers to put them, so that the root
// styling of tokens.css (page background, text color and font) and every element in <body> follow
// them.
const withPalette: Decorator = (story, context) => {
  const root = document.documentElement
  root.dataset.palette = context.globals.palette as string
  root.dataset.mode = context.globals.mode as string
  return story()
}

const preview: Preview = {
  decorators: [withPalette],
  globalTypes: {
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
  initialGlobals: { palette: 'teal', mode: 'light' },
  parameters: {
    layout: 'centered',
    // Accessibility violations fail the story's test. The check covers <body>, so elements outside
    // the story's root are checked too.
    a11y: { test: 'error', context: 'body' },
  },
}

export default preview
