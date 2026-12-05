# D-19 Native Button, Input and Label

- **Date**: 2026-12-05
- **Decision**: The choices PR #96 marked for review, accepted as proposed, except that the documentation leaves out
  the disabled link and the replacement for `focusableWhenDisabled`. The first choice supersedes part of D-18:
  - Canonical markup and native stories leave out configuration attributes that have their default value
    (`data-variant="secondary"`, `data-size="md"`). The criterion button-defaults keeps the look. This replaces
    D-18's rule that native stories keep default-valued attributes.
  - A label button is `<label class="ui-button">` with an `<input type="file">` as a direct child, and no `role` or
    `tabindex`. The file input takes the focus, and the browser handles Tab, Enter, Space and the click. A disabled
    label button has `aria-disabled="true"` on the label and `disabled` on the input.
  - The package stylesheet hides a file input that is a direct child of `.ui-button`, keeping it focusable, and the
    `.ui-button` shows the focus ring while that input has keyboard focus.
  - One native story per Given. The label stories name their criteria in `step()` and keep the legacy fixture names.
  - That the file chooser opens is checked by hand in real browsers, with trusted input and Playwright's
    `filechooser` event. The story tests check focus and activation with emulated input. A committed real-browser
    test needs its own decision.
  - A native component's documentation page is `.storybook-native/<Component>.mdx`, attached to its stories with
    `<Meta of>` and written from the template in `docs/native-contract.md`. Its tables are JSX, because the MDX has
    no GFM.
  - InputGroup stays with UI-022 (#44).
  - `[data-disabled]` pairs with two native selectors, `:disabled` and `[aria-disabled="true"]`, listed before it in
    the rule and inside `:not()`.
  - `.ui-button` sets `text-decoration: none` in its base rule, for a link styled as a button.
  - With default settings, Safari on macOS skips buttons, and so the label button's file input, when tabbing. The
    documentation states this as platform behavior.
  - The native screenshot test moves the pointer just outside the page before each render, as the legacy harness
    does.
- **Reason**: The input inside the label meets both label criteria without a script, which the issue's CSS-only scope
  requires; `role="button"` with `tabindex` would need a controller for Enter and Space. A package rule makes the
  copied markup work without consumer CSS and affects only file inputs. Without the default attributes the markup is
  shorter and renders the same: the screenshots are byte-identical. A play function cannot observe a file chooser.
  A page attached to the stories sits beside them in the native Storybook. Each native selector has the hook's
  specificity and, in the DOM capture, matches exactly when the hook is present. roach uses neither a disabled link
  nor `focusableWhenDisabled`, and the documentation promises no behavior that no story tests. A hovered label gives
  its control `:hover`, which changed a screenshot.
- **Decided by**: Mirza Merdovic
- **Revisit when**: A screen reader check finds the label button announced twice or wrongly; a consumer needs a
  disabled link or a focusable disabled button; a real-browser test project is added; `docs/controller-lifecycle.md`
  or `docs/native-contract.md` (D-11, D-13) moves into the native Storybook.
- **Issue**: #96
