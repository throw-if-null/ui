# D-18 Native foundations: palette data, ported stories and Tokens page

- **Date**: 2026-12-04
- **Decision**: The choices PR #93 marked for review, all accepted as proposed:
  - The native entry exports `retroPalettes`, `RetroPalette` and `ColorMode` from `src/themes/retro.ts`, a copy of the
    values in `src/themes/palettes.ts`, which the legacy entry keeps exporting. `src/themes/retro.test.mjs` checks
    with `node --test` that the built native and legacy entries export the same values, and with the TypeScript
    compiler, under `nodenext` and `bundler` resolution, that they export the same types. At cutover `retro.ts`
    stays and `palettes.ts` goes.
  - A native story shows a component that is not migrated yet with the legacy DOM capture minus what Base UI adds
    (`tabindex`, generated ids, `data-pressed`), and keeps configuration attributes that have their default value.
    The component's own issue settles its native markup and updates the story then.
  - Native stories render from HTML strings.
  - A ported story keeps the legacy title and export names, and copies the legacy story's helper code.
  - The text of the Foundations/Tokens page lives once, in `src/tokens/TokensContent.mdx`, which `<Meta isTemplate />`
    keeps out of both Storybooks' indexes. `src/tokens/Tokens.mdx` shows it in the React Storybook and
    `.storybook-native/Tokens.mdx` in the native one. The native Storybook loads MDX only from `.storybook-native/`.
  - The shared text keeps the React-only reason for setting the theme on `<html>` (overlays render in a portal under
    `<body>`). UI-053 rewrites it, unless an overlay issue does first.
  - No changeset: the published package changes only in README's "Native stories" section.
- **Reason**: The second `legacy-build-unchanged` test of UI-010 fails for a native module whose declaration the
  legacy build also emits, so re-exporting `palettes.ts` would need that approved test narrowed; a copy of five names
  and a test that compares both entries leaves it as approved. The legacy markup keeps the native screenshots equal
  to the legacy ones. An HTML string reads as the markup a consumer writes. Matching titles and names make story IDs
  and screenshot folders match across the two sets. Copying the helpers keeps the legacy story untouched and the
  helpers out of the package API. One shared text states each fact once without changing the React Storybook's
  configuration. No decision gives the reason that holds for native overlays yet.
- **Decided by**: Mirza Merdovic
- **Revisit when**: A component issue migrates a component that these stories show; an overlay issue lands; cutover
  removes `palettes.ts`.
- **Issue**: #93
