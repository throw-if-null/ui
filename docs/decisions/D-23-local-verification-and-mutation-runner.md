# D-23 Local verification and mutation runner

- **Date**: 2026-12-06
- **Decision**: The choices PR #109 marked for review, accepted as proposed, with the script tests added to CI:
  - `npm run test:mutations -- <component>` applies each mutation in a temporary copy of the checkout, with
    `node_modules` linked, and never writes the working tree. The runner removes the copy when it ends and on
    `SIGINT`, `SIGTERM` or `SIGHUP`; `SIGKILL` leaves it in the system temporary directory.
  - A component's mutation list is `src/<component>/<name>.mutations.json`: a `tests` map, which names each test by
    runner (`story-native`, `story-legacy` or `node`), file and name, and a `mutations` list. A mutation names its
    criterion, the file it changes, one `find` and `replace` pair or a list of `edits`, and the test that must fail.
    Each `find` text must occur exactly once in the file.
  - Before it applies any mutation, the runner runs each named test once on the unchanged copy. A test that fails
    there, or a name that runs no test, stops the run with an error, so a misspelled name cannot be reported as a
    surviving mutation.
  - `npm run verify` runs the steps of CI's `check` job, in its order, except `npm ci`. `scripts/verify.mjs` lists
    the steps. `verify` and `npm run test:scripts` fail if the list differs from `ci.yml`, and the `check` job runs
    `npm run test:scripts`.
  - `verify` runs the native tests in each engine that starts on the machine. Chromium must be installed. WebKit runs
    in Playwright's container image with Podman where it does not start on the host; without Podman or the image,
    the summary reports WebKit as not run and `verify` still passes.
  - `verify` compares no screenshots. Baselines come only from CI, and the Visual workflow compares them (D-15,
    D-16).
  - The Toggle mutation list is the first list. Its entries are the hand mutations of PR #101; all 45 fail their
    test.
- **Reason**: A temporary copy leaves `git status` unchanged after a finished, failed or interrupted run, which an
  in-place run with signal handlers cannot promise. The unchanged run costs about 6 seconds per story test and
  catches a wrong test name. Running the script tests in CI means a change to `ci.yml` that `verify` does not follow
  fails on GitHub as well as locally. Fedora lacks the Ubuntu libraries WebKit needs, and the container supplies
  them. The native screenshot comparison in the Playwright container did not match the CI baselines: 41 of 297
  screenshots differed by a few hundred pixels. Local comparison would need CI's screenshot jobs to run in the same
  container and every baseline to be regenerated there.
- **Decided by**: Mirza Merdovic
- **Revisit when**: local screenshot comparison is wanted; a mutation cannot be written as one exact `find`; `ci.yml`
  gains a step that `verify` cannot run as a one-line command.
- **Issue**: #105
