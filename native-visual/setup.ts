import { setProjectAnnotations } from '@storybook/html-vite'
import preview from '../.storybook-native/preview'

setProjectAnnotations(preview)

// <body> covers the viewport, so a screenshot of <body> shows elements fixed to the viewport.
// `flow-root` keeps a story's top margin inside <body>, so <body> starts at the top of the viewport.
const style = document.createElement('style')
style.textContent = 'body { display: flow-root; min-height: 100vh; }'
document.head.append(style)
