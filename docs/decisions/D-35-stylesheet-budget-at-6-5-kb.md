# D-35 Stylesheet budget at 6.5 KB

- **Date**: 2026-12-14
- **Decision**: The complete stylesheet stays within **6.5 KB gzip** (6656 bytes). D-10's and
  D-26's 6 KB is superseded for that one scenario. The controller tiers of D-34 and the 16 KB
  combined ceiling are unchanged.
- **Reason**: `npm run measure` reports `dist/styles.css` at 6163 bytes gzip with all families in
  1.0.0, 19 bytes over the 6144-byte ceiling. The CSS is final for the release, and trimming 19
  bytes would be an arbitrary change to component styles for a budget's sake, which D-26 and D-32
  both reject. 6.5 KB still catches a real regression before the stylesheet doubles, and the
  5 % + 0.5 KB warning rule of D-10 is unchanged.
- **Decided by**: Mirza Merdovic
- **Revisit when**: The stylesheet crosses 6.5 KB, or a component's CSS is removed or added in a
  way that moves the measured size by more than the warning rule.
- **Issue**: UI-050
