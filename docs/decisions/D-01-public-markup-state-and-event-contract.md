# D-01 Public markup, state and event contract

- **Date**: 2026-11-29
- **Decision**: The native release's public contract is: the documented subset of the existing `ui-*` classes; the
  configuration attributes `data-variant`, `data-size`, `data-tone`, `data-side` and `data-type`; state expressed only
  through native and ARIA state (`:disabled`, `aria-disabled`, `aria-pressed`, `aria-expanded`, `aria-checked`,
  `aria-selected`, `aria-orientation`, `[open]`, `:popover-open`); and `ui:`-prefixed `CustomEvent`s for transitions
  the platform has no event for. An event is dispatched on the component root after the state is applied, with
  `bubbles: true`, `cancelable: false`, `composed: false` and a typed `detail`, for user-initiated changes only: a
  programmatic setter emits nothing. Each component documents which attributes the consumer owns and which its
  controller owns; a controller never writes a consumer-owned attribute. Semantic token names, `@layer ui`, the root
  styling in `tokens.css`, and the `data-theme`, `data-palette` and `data-mode` attributes stay unchanged.
- **Reason**: Keeps the selectors the CSS already uses and that consumers' own CSS does not target, so promoting
  them breaks nothing. Renaming hooks to `data-ui-*` or new classes was rejected as churn without consumer benefit.
- **Decided by**: Mirza Merdovic
- **Revisit when**: A consumer needs a styling or behavior hook the contract lacks.
- **Issue**: #23
