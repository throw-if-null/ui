# D-34 Popup tier at 4.5 KB, and Toolbar is a composite controller

- **Date**: 2026-12-13
- **Decision**: D-32's tiers are revised against the complete M4 measurements:
  - A **simple controller** stays within **1.5 KB gzip** (measured: Toggle 1.2, Dialog 1.3,
    AlertDialog 1.1, Sheet 1.3, DockedPanel 1.1).
  - A **composite or popup controller** stays within **4.5 KB gzip** (measured: ToggleGroup 1.8,
    Toast 2.9, Tooltip 3.0, DropdownMenu 3.4, Toolbar 1.5, Select 4.1). D-32's 4.0 is superseded:
    Select crossed it after the form-participation work, and D-32 says report a crossing rather
    than trim behavior for a budget.
  - **Toolbar is composite**, not simple: it writes the roving `tabindex` of every item, so it owns
    several elements' state, which is D-31's definition of composite. Its 1539 bytes are under the
    composite tier.
  - The **combined common-interactive set** stays within **16 KB gzip** (measured 15.5 KB with all
    eleven controllers, shared modules counted once).
- **Reason**: `npm run measure` with all eleven controllers gives Select 4207 bytes, 111 bytes over
  D-32's 4096, and Toolbar 1539 bytes, 3 bytes over the simple tier. The two crossings have
  different causes: Select grew with UI-035.2's form participation and native tier, while Toolbar's
  kind was never classified. Trimming either to fit would remove criteria-mandated behavior, which
  D-32 rejects, and the peer comparison is unchanged. The combined set, the number a consumer pays,
  is still under its ceiling.
- **Decided by**: Mirza Merdovic
- **Revisit when**: A controller crosses its tier; the combined set crosses 16 KB; or the Toolbar
  turns out to be simple by a narrower reading of "owns several elements' state".
- **Issue**: UI-045
