# D-04 Runtime dependency policy

- **Date**: 2026-11-29
- **Decision**: The native core has no runtime dependency by default. A runtime dependency for one capability needs
  the evaluation record of the plan's section 6.3, a real-browser PoC on the actual markup, and the maintainer's
  approval for that capability. A new development dependency is approved in the issue that adds it. UI-029 decides
  popup positioning by comparing a local module (flip, shift, available height, transform origin) with
  `@floating-ui/dom`; keyboard and selection behavior stays local unless that PoC shows a library is clearly safer.
- **Reason**: Replacing Base UI with another mandatory library repeats the coupling the migration removes. A ban on
  every dependency would force a local positioning engine even if it proves worse.
- **Decided by**: Mirza Merdovic
- **Revisit when**: A PoC shows a local implementation cannot meet the accessibility criteria.
- **Issue**: #26
