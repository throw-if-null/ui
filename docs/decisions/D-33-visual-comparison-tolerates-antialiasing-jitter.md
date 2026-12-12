# D-33 Visual comparison tolerates antialiasing jitter, capped at 64 pixels

- **Date**: 2026-12-12
- **Decision**: The screenshot comparison of both visual projects
  (`vitest.legacy-baseline.config.ts`, `vitest.native-visual.config.ts`) sets
  `toMatchScreenshot.comparatorOptions.allowedMismatchedPixels: 64` (of an 800×600 capture,
  0.013 %). The any-mismatched-pixel rule of D-12 and D-14 is thereby narrowed: a state passes with
  up to 64 differing pixels. Everything else stays: baselines come only from CI, a missing baseline
  fails, and a difference over the cap fails with the diff artifact.
- **Reason**: Two independent CI `generate` runs on identical inputs (2026-12-12) captured 2 of the
  legacy toolbar states differently: 12 pixels per image, differing by 1–9 gray levels, all at the
  rounded-corner edges of the toolbar frame, with no positional shift (the alignment search is
  minimized at offset 0,0). That is rasterizer antialiasing-coverage jitter on curved edges, not
  text rendering: a direct Playwright probe shows `--disable-lcd-text`,
  `--font-render-hinting=none`, `--disable-font-subpixel-positioning` and
  `--force-color-profile=srgb` leave rendering byte-identical on this machine. Pinning the runner
  would remove the variable but was rejected by the maintainer on cost. The cap is 5× the measured
  worst case and still far below any real rendering change in this suite: the thinnest meaningful
  element (a 1 px separator line) is hundreds of pixels. Rejected: leaving the intermittent
  failure (the required check red on unrelated PRs), and a perceptual comparator (a larger policy
  change for the same evidence).
- **Decided by**: Mirza Merdovic
- **Revisit when**: A real visual regression passes under the cap (the cap is lowered, or the
  comparison is replaced); the jitter grows past the cap on a state; or a pinned runner becomes
  available without cost, which restores the strict rule.
- **Issue**: UI-059
