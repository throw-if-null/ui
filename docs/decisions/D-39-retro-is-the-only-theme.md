# D-39 Retro is the only theme

- **Date**: 2026-12-17
- **Decision**: The retro theme is the package's only theme. Its teal light-mode values become the root semantic-token values in `src/tokens/tokens.css`; `src/themes/` keeps only the palette and mode overrides; and the `data-theme` attribute leaves the public contract — no theme attribute, no `[data-theme="default"]` subtree restore. Retro's own color axes stay public contract unchanged: `data-palette` (`teal`, `blue`, `lavender`, `orange`, `brown`; default `teal`) and `data-mode` (`light`, `dark`; default light). `retroPalettes`, `RetroPalette` and `ColorMode` keep their names and values. Supersedes the `data-theme` clause of D-01 and the two-design-language goal of `docs/framework-independent-migration.md` §1.1.
- **Reason**: Every fixture, test page, baseline capture and the only consumer (roach) already render retro; the default theme is a parallel value set no consumer uses on purpose, and it doubles token documentation and baseline coverage. The semantic-token architecture makes the fold value-preserving: component CSS reads only semantic tokens and never notices. Palettes and modes stay because they are retro's own documented axes and roach's picker uses them. Renaming the exports was rejected: an extra break for no behavior change.
- **Decided by**: Mirza Merdovic
- **Revisit when**: A second design language is genuinely required, or roach retires its palette/mode picker and the axes can shrink.
- **Issue**: UI-086
