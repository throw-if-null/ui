# D-22 Verification split between agents, the maintainer and CI

- **Date**: 2026-12-05
- **Decision**: Who runs which check:
  - An agent runs only the checks of the code it changed: lint, typecheck, build, and the changed component's
    story and `*.test.mjs` tests. It does not run the full test suite or the Storybook builds, and it does not
    break and restore code by hand to show that a test can fail.
  - For each new or changed assertion, the agent adds an entry to the component's mutation list, which
    `npm run test:mutations` runs (UI-058, #105).
  - The agent pushes its branch and opens the pull request. CI runs the full suite and the screenshot comparison.
    The orchestrator starts the Visual run that proposes new baselines.
  - Before merging, the maintainer runs `npm run verify` and `npm run test:mutations -- <component>` locally when
    they choose, and the manual checks: the engines CI does not run, and Orca.
  - CI stays the gate on GitHub: `check` and `Visual / compare` (D-16).
  - This applies to issues started after UI-058 merges. Until then, agents verify as before.
- **Reason**: CI runs the full suite and the screenshot comparison on every pull request, so an agent that repeats
  them locally spends tokens without adding evidence. Breaking and restoring code by hand takes several tool calls
  per mutation (the Dialog slice ran 37); a committed mutation list costs the agent only its entries and can be run
  again after merge. The maintainer wants to run the checks locally to catch problems before merging.
- **Decided by**: Mirza Merdovic
- **Revisit when**: CI time becomes a problem; a mutation list cannot express the breakage a criterion needs; local
  results differ from CI's.
- **Issue**: #105
