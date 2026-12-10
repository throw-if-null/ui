import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'

// Strict Mode is the point of the fixture: in a development build it invokes every effect as
// setup, cleanup, setup, so the controllers must survive destroy and re-initialize on the same
// element (D-08). Build the app in development mode to see the replay.
createRoot(document.querySelector('#root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
