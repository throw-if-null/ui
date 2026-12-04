# D-08 Controller lifecycle and ownership

- **Date**: 2026-11-29
- **Decision**: A controller marks its root element with a non-enumerable property keyed by
  `Symbol.for('@throw-if-null/ui:<component>')`. A second `create*` on a marked element raises `invalid-state`.
  `destroy()` is idempotent and removes the marker, every listener (one `AbortController` per instance), timers,
  positioning subscriptions and every attribute the controller added; a destroyed handle's methods raise
  `invalid-state`; the element can be enhanced again. A listener on `document` or `window` that an instance adds while
  its popup is open and removes when the popup closes or the instance is destroyed is instance-owned and allowed under
  `[LIB-5]`; a listener that lives as long as the page is a global handler and is not allowed. Native mechanisms
  (popover light dismissal, dialog `cancel`) come first. The shared parts become a crosscut, named for the concern
  (for example `src/enhancement-lifecycle/`), only if UI-019 finds the invariant across the slice's two controllers.
  No composition helper (`enhance(root, registry)`) until the HTMX fixture shows a need.
- **Reason**: The marker lives on the caller's element, not in the module (`[LIB-3]`). It is not serialized into HTML,
  so an HTMX history snapshot restores as a fresh element; a `data-*` marker would restore elements that look
  enhanced and have no listeners. A caller-created scope would add API and detect duplicates only within one scope.
- **Decided by**: Mirza Merdovic
- **Revisit when**: The HTMX or React fixture shows the marker is insufficient, or a composition helper is needed.
- **Issue**: #29
