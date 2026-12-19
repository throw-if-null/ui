import { useEffect, useRef } from 'react'
import { createToggle } from '@throw-if-null/yesteryear'
import type { ToggleHandle } from '@throw-if-null/yesteryear'

interface Props {
  label: string
  /** The app's data. Reaches the controller through `setPressed`; never rendered as an attribute. */
  pressed: boolean
  onChange: (pressed: boolean) => void
}

// The controller owns `aria-pressed`: React renders the initial markup value once and never
// rewrites it, so a re-render cannot fight the controller for the attribute. The controller is
// created after the DOM commits and destroyed on unmount, so Strict Mode's setup, cleanup, setup
// leaves one live controller (D-08), and a remount starts a fresh one on the fresh element.
export function UiToggle({ label, pressed, onChange }: Props) {
  const buttonRef = useRef<HTMLButtonElement>(null)
  const handleRef = useRef<ToggleHandle | null>(null)
  const onChangeRef = useRef(onChange)
  // The latest callback without re-running the setup effect on an inline `onChange`.
  useEffect(() => {
    onChangeRef.current = onChange
  })

  useEffect(() => {
    const button = buttonRef.current
    if (button === null) return
    const handle = createToggle(button)
    handleRef.current = handle
    const listener = (event: Event) => {
      onChangeRef.current((event as CustomEvent<{ pressed: boolean }>).detail.pressed)
    }
    button.addEventListener('y2:toggle-change', listener)
    return () => {
      button.removeEventListener('y2:toggle-change', listener)
      handleRef.current?.destroy()
      handleRef.current = null
    }
  }, [])

  // `setPressed` writes `aria-pressed` and dispatches no event, so a data change of the app
  // follows the documented ownership in the other direction without an event.
  useEffect(() => {
    handleRef.current?.setPressed(pressed)
  }, [pressed])

  return (
    <button ref={buttonRef} type="button" className="y2-button y2-toggle" aria-pressed="false">
      {label}
    </button>
  )
}
