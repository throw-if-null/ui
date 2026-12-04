# D-13 Native selector map, dual-selector CSS and focus model

- **Date**: 2026-12-03
- **Decision**: The choices PR #86 marked for review, all accepted as proposed. Two of them refine D-01 and D-05:
  - D-01's list of states is a list of examples. Any native state is allowed, including `:focus`, `:checked`,
    `:has()`, `hidden`, `::backdrop` and `@starting-style`.
  - Menus and the custom select use roving focus: the highlighted item or option has DOM focus and CSS styles it with
    `:focus`. No element uses `aria-activedescendant`. D-05's custom select therefore does not follow the APG
    select-only combobox example, which keeps DOM focus on the trigger.
  - `docs/native-contract.md` holds the native contract overview and the component page template until the native
    Storybook (UI-014) gives component documentation a home.
  - The dual-selector convention lives in `AGENTS.md` "Rules for this package". A shared rule lists the native
    selector and the legacy selector as separate selectors, not as arguments of `:is()`.
  - The custom select's placeholder is styled with `:has()` over `aria-selected`. UI-035.1 settles the markup that
    rule needs.
  - A toast over the limit and a closing toast both get `hidden`. UI-039.1 decides whether a toast pushed over the
    limit gets an exit transition.
  - UI-053 deletes the legacy-only selectors, `:not()` arguments, rules and declarations that the convention leaves.
- **Reason**: Roving focus is what Base UI does today, so the legacy keyboard behavior and the highlight carry over.
  With `aria-activedescendant`, the highlighted option needs a state that is neither native nor ARIA, because
  `aria-selected` already marks the chosen value; D-01 rules such a state out. `:focus-visible` does not match an item
  that a script focuses after a click or a hover (checked in Chromium), so it would lose the highlight. Separate
  selectors keep their own specificity, and cutover deletes whole lines; `:is()` takes the specificity of its most
  specific argument. The contract page follows D-11's choice for the lifecycle page. `AGENTS.md` already holds the
  CSS rules that contributors read before changing CSS. `:has()` needs no state attribute.
- **Decided by**: Mirza Merdovic
- **Revisit when**: UI-014 adds native documentation pages; a browser at the D-02 floor fails the `:focus` or `:has()`
  checks of UI-032.1, UI-035.1 or UI-035.2; a manual screen reader check finds the custom select announced
  incorrectly.
- **Issue**: #86
