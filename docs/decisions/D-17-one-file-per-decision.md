# D-17 One file per decision

- **Date**: 2026-12-04
- **Decision**: Each project decision is one file, `docs/decisions/D-NN-<title>.md`, with the fields Date, Decision,
  Reason, Decided by, Revisit when and Issue. `DECISIONS.md` in the repository root stays the entry point of the
  decision log: the Coral note, the rules of the log, and a table with one row per decision (ID, linked title, date,
  and the decisions that refine or supersede it). A decision file is not edited after it is merged; a change gets a
  new file, and the row of the earlier decision names it. D-01 to D-16 moved to their files unchanged.
- **Reason**: The maintainer chose one file per decision. Coral's *Deciding and escalating* protocol names one file
  in the project root, `DECISIONS.md` by default; keeping that file as the index keeps the place an agent looks
  first, and `AGENTS.md` names the folder. The index also keeps the issue links to `DECISIONS.md` valid, and two
  pull requests that take the same ID conflict on its last row. Rejected: files without an index, where those links
  break and a duplicate ID merges without a conflict; one file, the protocol's default.
- **Decided by**: Mirza Merdovic
- **Revisit when**: Coral's protocol defines a decision log of several files; the index and the files disagree.
- **Issue**: the pull request that adds this entry
