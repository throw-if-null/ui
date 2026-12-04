# D-03 Packaging, release boundary and legacy line

- **Date**: 2026-11-29
- **Decision**: `@throw-if-null/ui` stays one package. The native core ships as **1.0.0**, a breaking release that
  removes the React components, React and React DOM peer dependencies, and the Base UI dependency. The React API
  ends at 0.7.x; consumers on `^0.7.0` stay there until they migrate. A legacy fix, if ever needed, comes from a
  `legacy/0.x` branch cut from the last 0.x tag and is published under the dist-tag `legacy`, after approval. No React
  adapters are built. Until cutover, the native code lives on `main` beside the React code: a staging entry builds to
  `dist/native/` and stays out of `package.json` `exports`; CI tests both. A CSS change during staging that keeps the
  legacy rendering identical still changes `styles.css`, so it gets a patch changeset and ships as 0.7.x. The roach
  trial uses an `npm pack` tarball; no prerelease is published unless the maintainer asks for one. Registry (GitHub
  Packages, private) and license (`UNLICENSED`) are unchanged.
- **Reason**: roach is the only consumer and pins `^0.7.0`, which never resolves to 1.0.0. A same-package subpath
  cannot remove the React peer dependency for native consumers. A separate package would rename the library; React
  adapters would be maintained for one consumer that can render native markup from JSX.
- **Decided by**: Mirza Merdovic
- **Revisit when**: A consumer needs the React API after cutover.
- **Issue**: #25
