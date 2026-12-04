# D-10 Payload budgets

- **Date**: 2026-11-29
- **Decision**: Provisional budgets, gzip: the complete stylesheet ≤ 6 KB; 0 KB of design-system JS on a CSS-only
  page; the common interactive set (Toggle, ToggleGroup, Toolbar, Dialog, Tooltip, DropdownMenu, Toast) ≤ 10 KB in
  total; the custom Select ≤ 5 KB; fonts reported, not budgeted. A regression above 5 % and 0.5 KB in the same
  scenario warns. Budgets change only through a reviewed entry here. UI-019 confirms or revises these values from
  the vertical slice's measurements, in a new entry.
- **Reason**: Set from the 0.7.0 measurements in `docs/migration/discovery.md` section 4. The plan's 18 KiB ceiling for
  the stylesheet is far above its measured size and would not catch a regression.
- **Decided by**: Mirza Merdovic
- **Revisit when**: UI-019 measures the vertical slice.
- **Issue**: #41
