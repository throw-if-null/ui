# D-14 Native story harness and native visual regression

- **Date**: 2026-12-03
- **Decision**: The choices PR #88 marked for review, all accepted as proposed:
  - The harness proof story is `.storybook-native/ThemeToolbar.stories.ts` ("Harness/Theme toolbar"). It renders only
    text and ports no legacy story.
  - Native visual tests and their baselines live in `native-visual/`, configured by
    `vitest.native-visual.config.ts`. The Vitest projects are `storybook-native` and `native-visual`; the scripts are
    `storybook:native`, `build-storybook:native` and `test:visual:native`; the CI artifacts are
    `storybook-native-static` and `native-visual-baselines`.
  - Once a set has baselines, a story without a baseline fails the comparison. Until the first baselines of a set are
    merged, the Visual workflow skips that set with a notice.
  - A native screenshot shows the story's first render, without its play function, in the default theme and the ten
    retro combinations, at 800×600.
  - CI's `check` job builds the native Storybook, so a failed native build blocks the deploy. The native comparison
    runs in the `compare` job of the Visual workflow.
  - The native preview reads the palette list from `src/themes/palettes.ts` until UI-011 exports it from the native
    entry.
  - The native Storybook uses `vite.native.config.ts` as its Vite configuration.
  - A native story is `<Name>.stories.ts` in its component's folder and imports only from `../native.js`.
  - The harness adds no native documentation pages.
- **Reason**: A text-only story tests the toolbar and the screenshot pipeline without anticipating a component's
  criteria, which need the maintainer's approval of criterion text and test diff together. Failing on a missing
  baseline keeps a new story from passing uncompared, as for legacy stories. Screenshots without the play function
  follow D-12's rules for the legacy set, so native and legacy screenshots can be compared. With both sets in one
  job, the "Visual / compare" check covers both. The default Vite configuration loads the React plugin, which put
  React's dev-mode script into the native preview.
- **Decided by**: Mirza Merdovic
- **Revisit when**: A component story needs screenshots after interaction; the native Storybook build slows CI enough
  to delay deploys; UI-011 exports the palette list; documentation pages are added to the native Storybook.
- **Issue**: #88
