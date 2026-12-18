# D-38 Public classes and the `<prefix>__` private marker

- **Date**: 2026-12-18
- **Decision**: The public markup contract is exactly what the component pages document in their
  Classes and attributes tables: the documented `<prefix>-*` classes, the configuration attributes
  (`data-variant`, `data-size`, `data-tone`, `data-side`, `data-type`, `data-theme`, `data-palette`,
  `data-mode` and the family-specific ones the tables list), the documented custom properties, and
  state expressed through native and ARIA state. Everything else the stylesheet uses is internal:
  undocumented classes, internal custom properties and keyframe names carry the `<prefix>__` marker
  (`ui-__*` today), so the boundary is readable in the selector itself; palette token names are
  internal without a marker. Native and ARIA state selectors (`:disabled`, `[open]`,
  `:popover-open`) are public by web standard, not by this policy, and carry no marker. Changing a
  documented class or attribute afterwards is a deliberate revision of the contract: it needs a
  changeset and a migration note in the component's page and the migration guide. An internal
  `<prefix>__` rename needs neither. This refines D-01's "documented subset" and replaces README's
  earlier statement that every `ui-*` class name is internal.
- **Reason**: D-01 made the documented subset public while README still called every `ui-*` class
  internal, so two authoritative documents disagreed about what a consumer may rely on. A visible
  marker (Material's `mdc-__` precedent) beats a list nobody finds: a consumer reading the stylesheet
  sees which selectors are contract and which may change. Marked internal on landing: the hidden
  form input the select controller writes (`ui-__select-input`), the docked panel's keyframes
  (`ui-__docked-panel-in-left/right`) and the slider's gradient custom property
  (`--ui-__slider-gradient`). Rejected: making every styled class public (it would freeze
  controller plumbing consumers never write, such as the hidden form input); renaming the public
  hooks to a new namespace now (UI-087's rename migrates the names once, with the package, not
  twice).
- **Decided by**: Mirza Merdovic
- **Revisit when**: UI-087 renames the package and migrates the names — the marker carries over as
  the new prefix's `__` form; a consumer needs a hook an internal selector provides — promote it
  deliberately: document it, add a changeset, drop the marker.
- **Issue**: UI-082 (#200)
