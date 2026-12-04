# D-05 Feature parity boundaries

- **Date**: 2026-11-29
- **Decision**: The native release keeps, changes or drops existing behavior as follows.
  - Multi-thumb Slider: deferred to a P2 follow-up (UI-036). The native Slider is a single-thumb
    `<input type="range">`; array values go.
  - Toast swipe dismissal: dropped. The close button dismisses.
  - Toast limit: kept, as a manager option with default 3; older toasts beyond it wait until one closes.
  - Toast F6 shortcut: dropped. The viewport is a named `region` reachable with Tab.
  - Toast role: no `role="dialog"`. Normal toasts are announced through a polite live region, `priority: 'high'`
    toasts through an assertive one.
  - ScrollArea: the native thin scrollbar replaces the custom overlay scrollbar, subject to the screenshot review in
    UI-025.
  - Select: two tiers. A styled native `<select>` for text options, and a custom select-only combobox for rich
    options such as color swatches. Values are strings.
  - Dialog and Sheet exit transitions: in CSS where the browser supports them; elsewhere they close without one.
    Entry transitions work at the D-02 floor.
  - Outside-click dismissal: Dialog and Sheet close on a backdrop click; AlertDialog does not.
  - Base UI's prop surface (`render`, function `className`, event details, `nativeButton`, `focusableWhenDisabled`,
    `alignItemWithTrigger`, toast `update` and `promise`) is not carried over. The migration guide maps each roach
    usage.
  - The `Input` story `ForwardsRef` is retired: the native element is the input.
- **Reason**: No consumer uses multiple thumbs, swipe, timed toasts or the F6 shortcut. The F6 shortcut would need a
  document listener for the page's lifetime, which `[LIB-5]` forbids. A swipe needs a single-pointer alternative
  anyway. A native `<select>` cannot render swatches outside Chromium.
- **Decided by**: Mirza Merdovic
- **Revisit when**: A consumer needs a dropped behavior.
- **Issue**: #27
