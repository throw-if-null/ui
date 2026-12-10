# D-29 Mutation lists cover the consumer fixtures

- **Date**: 2026-12-10
- **Decision**: Every new or changed assertion in a consumer fixture under `examples/` gets a mutation
  list beside it — `<fixture>/*.mutations.json` — exactly as a component's assertions do
  (`src/<component>/<name>.mutations.json`), and `npm run test:mutations -- <fixture-folder>` runs it.
  The runner resolves both arguments: a plain name is a component folder under `src/`; a path with a
  separator, such as `examples/htmx`, is a folder from the repository root. The coverage gap was
  flagged in the review of #122 and #123, which introduced the fixtures, and the maintainer decided
  the rule extends to them.
- **Reason**: The kill proof is the point of the mutation rule (D-22, D-23): an assertion that still
  passes when the behavior it names is broken does not check anything. The fixtures are the
  repository's own code with their own assertions; excluding them would leave exactly that hole.
  The React fixture's disclosed discrimination check in #123 — removing `handle.destroy()` from the
  effect cleanup made all four fixture tests fail — showed the entries kill; recording them as lists
  makes the proof permanent and repeatable instead of a one-off hand check.
- **Decided by**: Mirza Merdovic
- **Revisit when**: a fixture's test cannot be driven by the runner's three kinds (`story-native`,
  `story-legacy`, `node`) — that is a runner extension to decide, not an exemption from the rule.
- **Issue**: UI-041, UI-042
