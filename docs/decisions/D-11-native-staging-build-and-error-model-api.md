# D-11 Native staging build and error-model API

- **Date**: 2026-11-30
- **Decision**: The choices PR #83 marked for review, all accepted as proposed:
  - The staging entry is `src/native.ts`. It builds to `dist/native/`, one module per source module, with a
    declaration file beside each. `package.json` `files` excludes `dist/native`, so 0.7.x publishes the same tarball;
    the packed-consumer trials (UI-018, UI-046) decide how they include it.
  - Native modules use `nodenext` module resolution, so relative imports end in `.js` and a browser loads them
    without a bundler.
  - The native build minifies but keeps class and function names.
  - `UiError` takes positional arguments `(category, code, message)`. A code is typed per component:
    `UiErrorCode<'toggle'>` is `toggle/<reason>`.
  - The wording of `UiError.message` is not part of the contract and can change in any release. Callers branch on
    `category` and `code`.
  - `docs/controller-lifecycle.md` holds the controller lifecycle contract of D-08 until the native Storybook
    (UI-014) gives component documentation a home.
- **Reason**: The entry name and output path stay temporary until cutover replaces `src/index.ts` with the native
  entry. Explicit `.js` extensions are what native ES modules need without a build step. Kept names make `UiError`
  recognizable in consoles and stack traces. Positional arguments cover D-07's three fields; an options argument can
  be added later without breaking callers. A stable `message` would turn every wording fix into a breaking change.
- **Decided by**: Mirza Merdovic
- **Revisit when**: UI-014 adds native documentation pages; a packed trial needs `dist/native` in the tarball; an
  error needs more than `category`, `code` and `message`.
- **Issue**: #83
