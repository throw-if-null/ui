# D-16 Visual comparison required on main

- **Date**: 2026-12-04
- **Decision**: Branch protection on `main` requires the check `compare` from GitHub Actions ("Visual / compare") to
  pass. It does not require the branch to be up to date, a review, or that admins follow the rule. Force pushes to
  and deletion of `main` are blocked. CI's `check` is not required. This is the branch protection that D-12 left
  open.
- **Reason**: Component pull requests must leave the legacy screenshots unchanged until cutover, and a required check
  stops a merge that changes them. D-15 lets every pull request report the check. Admins keep the bypass because
  `GITHUB_TOKEN` opens the "Version packages" pull request and baseline pull requests against `main`, and GitHub
  runs no checks on those.
- **Decided by**: Mirza Merdovic
- **Revisit when**: The bypass gets used for pull requests other than those two; CI's `check` should also block
  merges; the Release workflow opens its pull request with a token that triggers checks.
- **Issue**: #92
