# Manual browser and accessibility verification

UI-051 records the checks of the native families on the D-02 platforms. The target is WCAG 2.2 AA
for documented usages, with the WAI-ARIA APG patterns for composite widgets.

## Platforms

D-02 fixes the floor at `baseline 2024`: Chrome and Edge 130, Firefox 132, Safari and iOS Safari
18.2. Its manual screen-reader check is Orca with Firefox and Chromium on Fedora; every other
platform is a gap unless the maintainer adds it.

| Platform | Status in this record |
|---|---|
| Fedora, Chromium (Playwright 1.65.1) | checked |
| Fedora, Firefox (Playwright 1.65.1) | checked |
| Fedora, WebKit | gap: Playwright's WebKit does not start here (missing system libraries) |
| macOS Safari 18.2 | gap: not available |
| iOS Safari 18.2, Android Chrome | gap: no device |
| Orca 49.7 with Firefox and Chromium | gap: the announcement review needs a listener; the agent cannot hear it |

## Method

The consumer pages of `src/consumer/` are the boundary: `css-only.html` holds the families without a
controller, one page holds each controller family, `nested.html` the nested overlays and
`lifecycle.html` the stress contacts. A scripted Playwright audit loaded every page in Chromium and
Firefox and recorded:

- **Keyboard**: eight Tab presses, and the focused element after each.
- **Forced colors**: a context with `forcedColors: 'active'`, one Tab, and the focused element's
  computed outline, shadow and color.
- **Zoom and reflow**: a 320 × 256 viewport, the WCAG reflow width, and whether the document
  scrolls horizontally.
- **Reduced motion**: a context with `reducedMotion: 'reduce'`, and every element whose computed
  transition or animation duration is over 10 ms.
- **Touch**: a 390 × 844 context with `hasTouch` and `isMobile`, and a tap on the first control.
- **Page errors**: every uncaught error of the page.

## Results

All 14 pages passed the checks below in both engines.

| Check | Result |
|---|---|
| Reflow at 320 px | Every page: `scrollWidth` equals `innerWidth`. No horizontal scroll. |
| Forced colors | The focused control keeps a `solid 2px` outline in every page; no page relies on a shadow that forced colors removes. |
| Keyboard | Tab reaches each page's control and leaves the page; no trap. The toggle group and the toolbar expose one roving tab stop. A closed popup adds none. Modal trapping is covered by each dialog family's tests. |
| Touch | The tap reached the first control on every page. The one Firefox toast probe lost its element after the tap closed the toast, which is a probe artifact, not a page error. |
| Page errors | None. |

## Reduced motion

Under `reducedMotion: 'reduce'`, these transitions remain:

| Family | Remaining motion | Longest |
|---|---|---|
| Button, Toggle, ToggleGroup, Toolbar | the press offset, `translate`, and the color and shadow | 0.12 s |
| Dialog, AlertDialog, DropdownMenu, Select | the popup's `opacity` and `scale` | 0.12 s |
| Toast | the toast's `opacity` and `translate` | 0.24 s |

Sheet, DockedPanel, Toast and Tooltip have explicit reduced-motion rules; the residual durations
above are the short color, shadow and small-scale transitions they do not cover. WCAG 2.2 AA does
not require a reduced-motion mode (2.3.3 is AAA), and no motion here is large or parallax. Accepted
as a gap, not a fix.

## Contrast

`npm test` runs every native story in Storybook with the accessibility addon, which runs axe,
including color-contrast. The forced-colors check above covers the high-contrast mode. A manual
contrast review of real content is part of the screen-reader gap below.

## Gaps

Accepted by the maintainer in the UI-051 review:

1. Screen-reader announcements with Orca on Fedora: no agent can listen. The pages are keyboard-
   and axe-clean, but the spoken names, roles and live announcements are unreviewed.
2. WebKit/Safari and real mobile devices: unavailable here. CI runs the native tests in WebKit.
3. The residual reduced-motion transitions in the table above.

Each accepted gap is a recorded limitation of this verification, not an open blocker.
