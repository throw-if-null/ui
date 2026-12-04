# D-15 Visual comparison only for pull requests that change a rendering input

- **Date**: 2026-12-04
- **Decision**: The `compare` job of the Visual workflow compares screenshots on every push to `main`, and on a pull
  request only if it changes a file the screenshots depend on: `src/`, `legacy-baseline/`, `native-visual/`,
  `.storybook/`, `.storybook-native/`, a Vite, Vitest or TypeScript configuration, `package.json`,
  `package-lock.json` or `.github/workflows/visual.yml` (`RENDERING_INPUTS` in the workflow). On any other pull
  request the job passes without comparing. This refines D-12, under which every pull request was compared.
- **Reason**: The job takes about five minutes, most of it for the 572 legacy screenshots, and a pull request that
  changes none of those files cannot change a screenshot. The job runs and passes, rather than the workflow being
  filtered by paths, because a required check from a workflow that does not run stays pending. Every push to `main`
  is still compared, so a screenshot that changes through a file outside the list fails on `main`.
- **Decided by**: Mirza Merdovic
- **Revisit when**: A screenshot changes through a file outside the list.
- **Issue**: #91
