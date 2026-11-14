import type { Decorator, Preview } from '@storybook/react-vite'
import '../src/styles.css'
import { retroPalettes } from '../src/index'

// Overlays render in a portal under <body>, so the theme goes on <html>, as in a consumer app.
const withTheme: Decorator = (Story, context) => {
  const root = document.documentElement
  root.dataset.theme = context.globals.theme as string
  root.dataset.palette = context.globals.palette as string
  root.dataset.mode = context.globals.mode as string
  return <Story />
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
    // Accessibility violations fail the story's test. The check covers <body>, so overlays rendered
    // in a portal are checked too.
    a11y: { test: 'error', context: 'body' },
  },
}

export default preview
