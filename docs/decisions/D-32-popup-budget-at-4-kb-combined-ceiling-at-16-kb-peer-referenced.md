# D-32 Popup budget at 4 KB, combined ceiling at 16 KB, peer-referenced

- **Date**: 2026-12-12
- **Decision**: The tiers of D-31 are revised against the complete M3 measurements, and the
  combined ceiling is re-based:
  - A **simple controller** stays within **1.5 KB gzip** (measured: Toggle 1.2, Dialog 1.3,
    AlertDialog 1.1).
  - A **composite or popup controller** stays within **4.0 KB gzip** (measured: ToggleGroup 1.8,
    Toast 2.7–2.9, Tooltip 3.0, DropdownMenu 3.1 without radio items and 3.4 with them, Select
    3.6). D-31's 3.0 is superseded: every popup controller crossed it, and none may be trimmed
    below its criteria.
  - The **combined common-interactive set** stays within **16 KB gzip**. D-10's provisional 10 KB
    is superseded: the six-controller set measured 9.5–10.0 KB on 2026-12-12 and the complete M3
    set projects to roughly 13–14 KB. UI-054 records the final table from the release candidate,
    and a measured set above 16 KB reopens this decision.
  - **"Heavy" is answered against the peer comparison**, not against our own history:
    [`docs/migration/payload-comparison.md`](../migration/payload-comparison.md) measures the same
    component mix at 7.6 KB gzip here against 53.8–188.3 KB for the web-component peers and
    612.4 KB for the React + Base UI stack, and the full library at 13.5 KB against 166.5–453.3 KB.
    A payload is re-based upward only while it stays an order of magnitude under the peers for the
    same mix.
- **Reason**: D-26's numbers were estimates from the vertical slice; D-31 split them by kind but
  kept 3.0 for popups, and the wave's five popup controllers measured 1.8–3.6 KB, all flagged
  rather than trimmed (D-26's and D-28's revisit conditions). The 10 KB ceiling likewise priced
  six of what is now a ten-controller set. The peer comparison, commissioned precisely to answer
  whether the weight is a problem, shows the component code is an order of magnitude lighter than
  comparable framework-free systems; the font payload (78–244 KB), not the controllers, dominates
  a real page's transfer, and it is a separate concern a consumer can subset. Rejected: trimming
  APG behavior to fit the old tiers (a parity regression for a budget's sake); keeping 10 KB until
  it fails (the decision would then be forced by red CI instead of evidence); adopting a peer's
  ceiling (Shoelace's 166 KB full library is not a standard we would want to meet).
- **Decided by**: Mirza Merdovic
- **Revisit when**: A controller crosses its tier; the measured combined set crosses 16 KB; or a
  peer comparison run shows this system no longer an order of magnitude under the peers for the
  common mix. Font payload reduction (subsetting) is its own issue, not this one.
- **Issue**: none (the decision PR); D-31's row lists this decision.
