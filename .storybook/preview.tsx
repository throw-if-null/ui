import type { Decorator, Preview } from '@storybook/react-vite'
import '../src/styles.css'

// Overlays render in a portal under <body>, so the theme goes on <html>, as in a consumer app.
const withTheme: Decorator = (Story, context) => {
  document.documentElement.dataset.theme = context.globals.theme as string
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
  },
  initialGlobals: { theme: 'retro' },
  parameters: {
    layout: 'centered',
    // Accessibility violations fail the story's test. The check covers <body>, so overlays rendered
    // in a portal are checked too.
    a11y: { test: 'error', context: 'body' },
  },
}

export default preview
