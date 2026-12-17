# D-36 Combined ceiling at 20 KB

- **Date**: 2026-12-17
- **Decision**: The combined common-interactive set stays within **20 KB gzip** (20480 bytes).
  D-34's 16 KB is superseded for that one ceiling. The per-controller tiers of D-34 are unchanged.
- **Reason**: D-34 recorded 16 KB with all eleven controllers at 15.5 KB — about half a kilobyte of
  headroom, so every new controller crossed it and the ceiling was renegotiated each time. UI-060's
  `createSlider` (1.1 KB, the smallest controller graph measured) put the set at 16475 B, 91 B over,
  and D-31, D-32 and D-34 all say report a crossing rather than trim criteria-mandated behavior. The
  maintainer chose durable headroom over a repeated ~0.5 KB bump: the combined number only reaches a
  consumer who uses every controller, and the D-10 warning rule (5 % + 0.5 KB) still flags gradual
  growth between ceilings.
- **Decided by**: Mirza Merdovic
- **Revisit when**: The combined set crosses 20 KB, or the D-10 warning rule fires twice on the
  combined row without a new controller accounting for the growth.
- **Issue**: UI-060
