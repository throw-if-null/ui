import { useState } from 'react'
import { UiDialog } from './Dialog'
import { UiToggle } from './Toggle'

// The app owns the data: `pressed` is application state, the controller owns the interaction
// state on the element. `session` remounts the toggle subtree, so that a real unmount and mount
// cycle runs beside Strict Mode's replay of one mount.
export function App() {
  const [pressed, setPressed] = useState(false)
  const [session, setSession] = useState(0)

  return (
    <main>
      <section>
        <UiToggle key={session} label="Favorites only" pressed={pressed} onChange={setPressed} />
        <button type="button" className="ui-button" onClick={() => setSession(current => current + 1)}>
          Remount
        </button>
        <button type="button" className="ui-button" onClick={() => setPressed(false)}>
          Reset
        </button>
        <p>{pressed ? 'Pressed' : 'Not pressed'}</p>
      </section>
      <UiDialog id="confirm" title="Confirm" description="Continue?" />
    </main>
  )
}
