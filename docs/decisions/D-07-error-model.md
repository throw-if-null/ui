# D-07 Error model

- **Date**: 2026-11-29
- **Decision**: The native package declares one error model: `UiError`, a subclass of `Error` with `category`,
  `code` and `message`. The categories are `invalid-markup` (a supplied element or a required part is missing or
  wrong), `invalid-argument` (an option is out of range) and `invalid-state` (the element is already enhanced, or the
  handle is destroyed). Each component owns its codes, prefixed with its name (`toggle/not-a-button`). A `create*`
  function validates everything before it changes the DOM, so a failure leaves the markup untouched. The class and
  the code type are public contract. Nothing logs; the consumer presents errors. The model lives in the crosscut
  `src/ui-error/`. At cutover the README contract replaces "raises no errors of its own" with this model.
- **Reason**: Once the package validates its own input, four Coral rules require a declared error model:
  - `[ERR-1]` ([`ARCHITECTURE.md`](https://github.com/throw-if-null/coral/blob/v0.8.0/ARCHITECTURE.md)): one small,
    stable, structured error model per published package.
  - `[ERR-2]` ([`PRODUCTION.md`](https://github.com/throw-if-null/coral/blob/v0.8.0/PRODUCTION.md)): errors are raised
    through that model's constructors, never as ad-hoc types, in the baseline shape `{category, code, message}`.
  - `[LIB-8]` and `[LIB-10]` ([`appendix/library.md`](https://github.com/throw-if-null/coral/blob/v0.8.0/appendix/library.md)):
    a library raises typed errors from its model and never renders them, and it validates input at its public API.

  Silent no-ops would hide caller mistakes; ad-hoc `Error`s break `[ERR-2]`.
- **Decided by**: Mirza Merdovic
- **Revisit when**: A failure fits no category.
- **Issue**: #28
