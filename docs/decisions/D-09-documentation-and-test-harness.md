# D-09 Documentation and test harness

- **Date**: 2026-11-29
- **Decision**: Native stories use `@storybook/html-vite` at the installed Storybook version (10.6.9) in a second
  configuration, `.storybook-native/`, with `*.stories.ts` files, and run in a second Vitest project with the same
  accessibility rule (`test: 'error'`, `context: 'body'`) and theme toolbar. CI tests and builds both Storybooks. The
  deployed site stays the legacy Storybook until cutover; CI uploads the native build as an artifact. At cutover the
  native configuration becomes `.storybook/` and the deploy serves it. Visual regression uses Vitest browser mode's
  screenshot assertion, with baselines generated and compared only in CI's Linux Chromium and updated through a
  reviewed CI run.
- **Reason**: Keeps executable stories, the a11y addon, the theme toolbar and the deploy flow. Native stories inside
  the React Storybook would render through React, which can overwrite controller-owned DOM. Local screenshots differ
  from CI's because font rendering differs.
- **Decided by**: Mirza Merdovic
- **Revisit when**: `@storybook/html-vite` falls behind the Storybook version, or CI screenshots prove unstable.
- **Issue**: #30
