# D-25 Native staging build in the packed tarball

- **Date**: 2026-12-06
- **Decision**: The packed-consumer trial (UI-018) includes the native staging build in the package
  tarball: `package.json` `files` is `["dist"]`, so the tarball carries `dist/native/` beside the
  legacy output. The `exports` map is unchanged (D-03): the native entry stays outside it until the
  cutover change (UI-053). A packed consumer imports the native entry by direct path into the
  installed package, `…/@throw-if-null/ui/dist/native/native.js`; a package-specifier import arrives
  with cutover. `src/native.test.mjs` keeps asserting that the legacy build emits no native module;
  the tarball's assertions live in the consumer harness (`src/consumer/pack.test.mjs`): the native
  files are packed, and nothing outside `dist/`, `package.json` and `README.md` is. UI-046 packs the
  same way.
- **Reason**: D-11 left the inclusion to the packed-consumer trials and set "a packed trial needs
  `dist/native` in the tarball" as its revisit condition; UI-018's criterion names `npm pack` output
  installed into a clean fixture. Keeping `exports` unchanged preserves the 0.7 contract, so the
  addition ships as a patch changeset.
- **Decided by**: Mirza Merdovic
- **Revisit when**: Cutover (UI-053) replaces the entry and `exports`; a consumer needs a
  package-specifier import of the native entry before cutover.
- **Issue**: #40
