# D-37 Required checks on main, and the scoped admin bypass

- **Date**: 2026-12-18
- **Decision**: Branch protection on `main` requires **both** `check` (the CI workflow's job) and
  `compare` (the Visual workflow's job), each scoped to its purpose: `check` is the behavior gate
  that every pull request reports, `compare` the visual gate that D-15 scopes to pull requests that
  change a rendering input, which report it green without a comparison. Administrators follow the
  rule (`enforce_admins: true`). The one bypass is the documented procedure for the two pull-request
  kinds GitHub runs no checks on, because a required check that never reports would block them
  forever: the "Version packages" pull request that Release opens, and the visual-baseline pull
  requests that Visual opens. The maintainer lifts admin enforcement, merges, and restores it; the
  lift and the restore are each one `gh api` call, recorded in README's Release and Visual regression
  sections. Beyond merges, the same rule gates the workflows that act on a push to `main`: Release
  waits for `check` and `compare` to conclude successfully for the exact commit before it opens or
  publishes anything, and the Storybook deploy job waits for `compare` of the exact commit before it
  builds or pushes the image. A pull request that changes the Storybook image or its inputs builds
  the image and runs its tests in CI, without production secrets and without a push to GHCR. This
  refines D-16's required-checks rule and reconciles it with D-22's statement that CI's gates are
  `check` and `compare`.
- **Reason**: D-16 required only `compare` because the legacy screenshots were what a merge could
  silently break, and D-22 later named both checks as CI's gates without changing the protection
  rule — so the two records disagreed about the intended gate, and in the live rule a behavior-only
  pull request whose `check` failed could merge, because such a pull request reports `compare` green
  without a comparison (D-15). Rejected: keeping `compare` alone (it gates nothing for behavior);
  requiring `check` alone (it cannot see a rendering regression); `enforce_admins: false` (the
  maintainer keeps a one-click silent bypass, which the issue's Done line — failing checks cannot
  *silently* merge — forbids; with the rule enforced, every bypass is the visible setting change of
  the documented procedure); and giving the token-opened pull requests checks of their own (GitHub
  runs no workflow on a pull request that `GITHUB_TOKEN` opens, so it needs a bot account or a
  personal token — new infrastructure to avoid two `gh api` calls per release).
- **Decided by**: Mirza Merdovic
- **Revisit when**: The bypass procedure is used for any pull request other than the two token
  kinds; a pull-request kind that reports no checks appears; a bot account opens the Release and
  baseline pull requests with checks, and the procedure goes.
- **Issue**: UI-069 (#192)
