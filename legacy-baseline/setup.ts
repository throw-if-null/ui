import { setProjectAnnotations } from '@storybook/react-vite'
import preview from '../.storybook/preview'

setProjectAnnotations(preview)

// Dialogs, sheets and toasts are fixed to the viewport. <body> covers the viewport, so a screenshot
// of <body> shows them. `flow-root` keeps a story's top margin inside <body>, so <body> starts at
// the top of the viewport.
const style = document.createElement('style')
style.textContent = 'body { display: flow-root; min-height: 100vh; }'
document.head.append(style)
