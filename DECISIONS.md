# Decisions

The project follows [Coral](https://github.com/throw-if-null/coral), a set of rules for organising code in a
repository. `CORAL.md` records the Coral version (0.8.0) and the scopes the project adopts; `CORAL-CONTRACT.md`
lists every rule in force. An ID in brackets, such as `[ERR-1]`, names a Coral rule.

This file is the project decision log of Coral's
[*Deciding and escalating*](https://coral.appsandtools.work/guides/deciding-and-escalating) protocol. Append-only:
one entry per decision. A reversed decision gets a new entry that names the entry it supersedes. Read it after
`CORAL-CONTRACT.md` and `CORAL.md`. A decision recorded here is settled.

Entries D-01 to D-10 decide the native migration planned in
[`docs/framework-independent-migration.md`](docs/framework-independent-migration.md), on the evidence in
[`docs/migration/`](docs/migration/). The backlog is the GitHub Project
[throw-if-null/ui — Native Web Migration](https://github.com/orgs/throw-if-null/projects/7).

## D-01 Public markup, state and event contract

- **Date**: 2026-11-29
- **Decision**: The native release's public contract is: the documented subset of the existing `ui-*` classes; the
  configuration attributes `data-variant`, `data-size`, `data-tone`, `data-side` and `data-type`; state expressed only
  through native and ARIA state (`:disabled`, `aria-disabled`, `aria-pressed`, `aria-expanded`, `aria-checked`,
  `aria-selected`, `aria-orientation`, `[open]`, `:popover-open`); and `ui:`-prefixed `CustomEvent`s for transitions
  the platform has no event for. An event is dispatched on the component root after the state is applied, with
  `bubbles: true`, `cancelable: false`, `composed: false` and a typed `detail`, for user-initiated changes only: a
  programmatic setter emits nothing. Each component documents which attributes the consumer owns and which its
  controller owns; a controller never writes a consumer-owned attribute. Semantic token names, `@layer ui`, the root
  styling in `tokens.css`, and the `data-theme`, `data-palette` and `data-mode` attributes stay unchanged.
- **Reason**: Keeps the selectors the CSS already uses and that consumers' own CSS does not target, so promoting
  them breaks nothing. Renaming hooks to `data-ui-*` or new classes was rejected as churn without consumer benefit.
- **Decided by**: Mirza Merdovic
- **Revisit when**: A consumer needs a styling or behavior hook the contract lacks.
- **Issue**: #23

## D-02 Browser and accessibility support

- **Date**: 2026-11-29
- **Decision**: The browser floor is the browserslist query `baseline 2024`: Chrome and Edge 130, Firefox 132,
  Safari and iOS Safari 18.2 (browserslist 4.29.6, baseline-browser-mapping 2.11.40). Required behavior may rely on
  `<dialog>` with `showModal()`, the Popover API, `:has()`, `:modal`, `inert`, `@starting-style` and
  `transition-behavior`. Invoker commands (`commandfor`), CSS anchor positioning, `dialog[closedby]`, `overlay` exit
  transitions, `field-sizing`, customizable `<select>` and `interestfor` are progressive enhancement only, each with a
  working fallback. CI tests in Chromium; Firefox and WebKit are added for a component whose behavior depends on the
  engine. The accessibility target is WCAG 2.2 AA for documented usages, with WAI-ARIA APG patterns for composite
  widgets. Manual screen-reader checks use Orca with Firefox and Chromium on Fedora; every other platform is
  recorded as a gap unless the maintainer adds it.
- **Reason**: Baseline 2024 covers every native feature the planned components need. "Widely available" would
  exclude `@starting-style` entry transitions; "latest two versions" would exclude devices that lag on Safari
  updates.
- **Decided by**: Mirza Merdovic
- **Revisit when**: A required behavior needs a feature outside Baseline 2024, or a consumer reports users below the
  floor.
- **Issue**: #24

## D-03 Packaging, release boundary and legacy line

- **Date**: 2026-11-29
- **Decision**: `@throw-if-null/ui` stays one package. The native core ships as **1.0.0**, a breaking release that
  removes the React components, React and React DOM peer dependencies, and the Base UI dependency. The React API
  ends at 0.7.x; consumers on `^0.7.0` stay there until they migrate. A legacy fix, if ever needed, comes from a
  `legacy/0.x` branch cut from the last 0.x tag and is published under the dist-tag `legacy`, after approval. No React
  adapters are built. Until cutover, the native code lives on `main` beside the React code: a staging entry builds to
  `dist/native/` and stays out of `package.json` `exports`; CI tests both. A CSS change during staging that keeps the
  legacy rendering identical still changes `styles.css`, so it gets a patch changeset and ships as 0.7.x. The roach
  trial uses an `npm pack` tarball; no prerelease is published unless the maintainer asks for one. Registry (GitHub
  Packages, private) and license (`UNLICENSED`) are unchanged.
- **Reason**: roach is the only consumer and pins `^0.7.0`, which never resolves to 1.0.0. A same-package subpath
  cannot remove the React peer dependency for native consumers. A separate package would rename the library; React
  adapters would be maintained for one consumer that can render native markup from JSX.
- **Decided by**: Mirza Merdovic
- **Revisit when**: A consumer needs the React API after cutover.
- **Issue**: #25

## D-04 Runtime dependency policy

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

## D-05 Feature parity boundaries

- **Date**: 2026-11-29
- **Decision**: The native release keeps, changes or drops existing behavior as follows.
  - Multi-thumb Slider: deferred to a P2 follow-up (UI-036). The native Slider is a single-thumb
    `<input type="range">`; array values go.
  - Toast swipe dismissal: dropped. The close button dismisses.
  - Toast limit: kept, as a manager option with default 3; older toasts beyond it wait until one closes.
  - Toast F6 shortcut: dropped. The viewport is a named `region` reachable with Tab.
  - Toast role: no `role="dialog"`. Normal toasts are announced through a polite live region, `priority: 'high'`
    toasts through an assertive one.
  - ScrollArea: the native thin scrollbar replaces the custom overlay scrollbar, subject to the screenshot review in
    UI-025.
  - Select: two tiers. A styled native `<select>` for text options, and a custom select-only combobox for rich
    options such as color swatches. Values are strings.
  - Dialog and Sheet exit transitions: in CSS where the browser supports them; elsewhere they close without one.
    Entry transitions work at the D-02 floor.
  - Outside-click dismissal: Dialog and Sheet close on a backdrop click; AlertDialog does not.
  - Base UI's prop surface (`render`, function `className`, event details, `nativeButton`, `focusableWhenDisabled`,
    `alignItemWithTrigger`, toast `update` and `promise`) is not carried over. The migration guide maps each roach
    usage.
  - The `Input` story `ForwardsRef` is retired: the native element is the input.
- **Reason**: No consumer uses multiple thumbs, swipe, timed toasts or the F6 shortcut. The F6 shortcut would need a
  document listener for the page's lifetime, which `[LIB-5]` forbids. A swipe needs a single-pointer alternative
  anyway. A native `<select>` cannot render swatches outside Chromium.
- **Decided by**: Mirza Merdovic
- **Revisit when**: A consumer needs a dropped behavior.
- **Issue**: #27

## D-06 Planning artifacts

- **Date**: 2026-11-29
- **Decision**: The migration plan is `docs/framework-independent-migration.md`; its status line marks the sections
  that the project and this file replace. `docs/migration/discovery.md` and `docs/migration/component-inventory.md` are
  the evidence the issues cite. The GitHub Project [#7](https://github.com/orgs/throw-if-null/projects/7) holds the
  backlog, and this file holds the decisions. No other copy of either is kept.
- **Reason**: One source of truth for the work and one for decisions.
- **Decided by**: Mirza Merdovic
- **Revisit when**: The project or this log cannot hold what a later session needs.

## D-07 Error model

- **Date**: 2026-11-29
- **Decision**: The native package declares one error model: `UiError`, a subclass of `Error` with `category`,
  `code` and `message`. The categories are `invalid-markup` (a supplied element or a required part is missing or
  wrong), `invalid-argument` (an option is out of range) and `invalid-state` (the element is already enhanced, or the
  handle is destroyed). Each component owns its codes, prefixed with its name (`toggle/not-a-button`). A `create*`
  function validates everything before it changes the DOM, so a failure leaves the markup untouched. The class and
  the code type are public contract. Nothing logs; the consumer presents errors. The model lives in the crosscut
  `src/ui-error/`. At cutover the README contract replaces "raises no errors of its own" with this model.
- **Reason**: Once the package validates its own input, four Coral rules require a declared error model:
  - `[ERR-1]` ([`ARCHITECTURE.md`](https://github.com/throw-if-null/coral/blob/v0.8.0/ARCHITECTURE.md)): one small,
    stable, structured error model per published package.
  - `[ERR-2]` ([`PRODUCTION.md`](https://github.com/throw-if-null/coral/blob/v0.8.0/PRODUCTION.md)): errors are raised
    through that model's constructors, never as ad-hoc types, in the baseline shape `{category, code, message}`.
  - `[LIB-8]` and `[LIB-10]` ([`appendix/library.md`](https://github.com/throw-if-null/coral/blob/v0.8.0/appendix/library.md)):
    a library raises typed errors from its model and never renders them, and it validates input at its public API.

  Silent no-ops would hide caller mistakes; ad-hoc `Error`s break `[ERR-2]`.
- **Decided by**: Mirza Merdovic
- **Revisit when**: A failure fits no category.
- **Issue**: #28

## D-08 Controller lifecycle and ownership

- **Date**: 2026-11-29
- **Decision**: A controller marks its root element with a non-enumerable property keyed by
  `Symbol.for('@throw-if-null/ui:<component>')`. A second `create*` on a marked element raises `invalid-state`.
  `destroy()` is idempotent and removes the marker, every listener (one `AbortController` per instance), timers,
  positioning subscriptions and every attribute the controller added; a destroyed handle's methods raise
  `invalid-state`; the element can be enhanced again. A listener on `document` or `window` that an instance adds while
  its popup is open and removes when the popup closes or the instance is destroyed is instance-owned and allowed under
  `[LIB-5]`; a listener that lives as long as the page is a global handler and is not allowed. Native mechanisms
  (popover light dismissal, dialog `cancel`) come first. The shared parts become a crosscut, named for the concern
  (for example `src/enhancement-lifecycle/`), only if UI-019 finds the invariant across the slice's two controllers.
  No composition helper (`enhance(root, registry)`) until the HTMX fixture shows a need.
- **Reason**: The marker lives on the caller's element, not in the module (`[LIB-3]`). It is not serialized into HTML,
  so an HTMX history snapshot restores as a fresh element; a `data-*` marker would restore elements that look
  enhanced and have no listeners. A caller-created scope would add API and detect duplicates only within one scope.
- **Decided by**: Mirza Merdovic
- **Revisit when**: The HTMX or React fixture shows the marker is insufficient, or a composition helper is needed.
- **Issue**: #29

## D-09 Documentation and test harness

- **Date**: 2026-11-29
- **Decision**: Native stories use `@storybook/html-vite` at the installed Storybook version (10.6.9) in a second
  configuration, `.storybook-native/`, with `*.stories.ts` files, and run in a second Vitest project with the same
  accessibility rule (`test: 'error'`, `context: 'body'`) and theme toolbar. CI tests and builds both Storybooks. The
  deployed site stays the legacy Storybook until cutover; CI uploads the native build as an artifact. At cutover the
  native configuration becomes `.storybook/` and the deploy serves it. Visual regression uses Vitest browser mode's
  screenshot assertion, with baselines generated and compared only in CI's Linux Chromium and updated through a
  reviewed CI run.
- **Reason**: Keeps executable stories, the a11y addon, the theme toolbar and the deploy flow. Native stories inside
  the React Storybook would render through React, which can overwrite controller-owned DOM. Local screenshots differ
  from CI's because font rendering differs.
- **Decided by**: Mirza Merdovic
- **Revisit when**: `@storybook/html-vite` falls behind the Storybook version, or CI screenshots prove unstable.
- **Issue**: #30

## D-10 Payload budgets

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

## D-11 Native staging build and error-model API

- **Date**: 2026-11-30
- **Decision**: The choices PR #83 marked for review, all accepted as proposed:
  - The staging entry is `src/native.ts`. It builds to `dist/native/`, one module per source module, with a
    declaration file beside each. `package.json` `files` excludes `dist/native`, so 0.7.x publishes the same tarball;
    the packed-consumer trials (UI-018, UI-046) decide how they include it.
  - Native modules use `nodenext` module resolution, so relative imports end in `.js` and a browser loads them
    without a bundler.
  - The native build minifies but keeps class and function names.
  - `UiError` takes positional arguments `(category, code, message)`. A code is typed per component:
    `UiErrorCode<'toggle'>` is `toggle/<reason>`.
  - The wording of `UiError.message` is not part of the contract and can change in any release. Callers branch on
    `category` and `code`.
  - `docs/controller-lifecycle.md` holds the controller lifecycle contract of D-08 until the native Storybook
    (UI-014) gives component documentation a home.
- **Reason**: The entry name and output path stay temporary until cutover replaces `src/index.ts` with the native
  entry. Explicit `.js` extensions are what native ES modules need without a build step. Kept names make `UiError`
  recognizable in consoles and stack traces. Positional arguments cover D-07's three fields; an options argument can
  be added later without breaking callers. A stable `message` would turn every wording fix into a breaking change.
- **Decided by**: Mirza Merdovic
- **Revisit when**: UI-014 adds native documentation pages; a packed trial needs `dist/native` in the tarball; an
  error needs more than `category`, `code` and `message`.
- **Issue**: #83

## D-12 Legacy baseline harness and visual regression

- **Date**: 2026-11-30
- **Decision**: The choices PR #84 marked for review, all accepted as proposed:
  - The capture and screenshot harness lives in `legacy-baseline/` at the repository root, with its own Vitest
    configuration. Its fixtures import from `src/index` and are captured as DOM only. It goes with the React
    implementation at cutover.
  - Screenshots are compared in a separate workflow, `Visual` (`.github/workflows/visual.yml`), not in `ci.yml`. The
    `deploy` job does not wait for it. It blocks a merge only if branch protection requires "Visual / compare".
  - Baselines are generated by a manual run of that workflow: a read-only job runs `npm ci` and renders the images;
    a separate job with `contents: write` and `pull-requests: write`, which runs no `npm ci` and executes nothing from
    the artifact, copies only regular `.png` files and opens the baseline PR. The reviewer of that PR checks every
    image, because a compromised dependency could plant misleading ones.
  - Every story state is compared in the default theme and the ten retro combinations, at an 800×600 viewport, with
    no mismatched pixel allowed.
  - The DOM capture (`npm run capture:dom`) is not run in CI.
- **Reason**: The harness only serves the legacy implementation, so it stays outside `src/`. A separate workflow keeps
  `ci.yml` and the deploy path unchanged. The job split keeps the write token off the runner that executes the
  dependencies' install scripts. Comparing interactive states catches regressions in open, hover and focus styles
  that the initial render does not show. The DOM changes only when components change, which their own tests cover.
- **Decided by**: Mirza Merdovic
- **Revisit when**: Screenshot comparisons prove unstable; the baselines grow enough to slow clones; the legacy
  implementation is removed at cutover.
- **Issue**: #84

## D-13 Native selector map, dual-selector CSS and focus model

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

## D-14 Native story harness and native visual regression

- **Date**: 2026-12-03
- **Decision**: The choices PR #88 marked for review, all accepted as proposed:
  - The harness proof story is `.storybook-native/ThemeToolbar.stories.ts` ("Harness/Theme toolbar"). It renders only
    text and ports no legacy story.
  - Native visual tests and their baselines live in `native-visual/`, configured by
    `vitest.native-visual.config.ts`. The Vitest projects are `storybook-native` and `native-visual`; the scripts are
    `storybook:native`, `build-storybook:native` and `test:visual:native`; the CI artifacts are
    `storybook-native-static` and `native-visual-baselines`.
  - Once a set has baselines, a story without a baseline fails the comparison. Until the first baselines of a set are
    merged, the Visual workflow skips that set with a notice.
  - A native screenshot shows the story's first render, without its play function, in the default theme and the ten
    retro combinations, at 800×600.
  - CI's `check` job builds the native Storybook, so a failed native build blocks the deploy. The native comparison
    runs in the `compare` job of the Visual workflow.
  - The native preview reads the palette list from `src/themes/palettes.ts` until UI-011 exports it from the native
    entry.
  - The native Storybook uses `vite.native.config.ts` as its Vite configuration.
  - A native story is `<Name>.stories.ts` in its component's folder and imports only from `../native.js`.
  - The harness adds no native documentation pages.
- **Reason**: A text-only story tests the toolbar and the screenshot pipeline without anticipating a component's
  criteria, which need the maintainer's approval of criterion text and test diff together. Failing on a missing
  baseline keeps a new story from passing uncompared, as for legacy stories. Screenshots without the play function
  follow D-12's rules for the legacy set, so native and legacy screenshots can be compared. With both sets in one
  job, the "Visual / compare" check covers both. The default Vite configuration loads the React plugin, which put
  React's dev-mode script into the native preview.
- **Decided by**: Mirza Merdovic
- **Revisit when**: A component story needs screenshots after interaction; the native Storybook build slows CI enough
  to delay deploys; UI-011 exports the palette list; documentation pages are added to the native Storybook.
- **Issue**: #88

## D-15 Visual comparison only for pull requests that change a rendering input

- **Date**: 2026-12-04
- **Decision**: The `compare` job of the Visual workflow compares screenshots on every push to `main`, and on a pull
  request only if it changes a file the screenshots depend on: `src/`, `legacy-baseline/`, `native-visual/`,
  `.storybook/`, `.storybook-native/`, a Vite, Vitest or TypeScript configuration, `package.json`,
  `package-lock.json` or `.github/workflows/visual.yml` (`RENDERING_INPUTS` in the workflow). On any other pull
  request the job passes without comparing. This refines D-12, under which every pull request was compared.
- **Reason**: The job takes about five minutes, most of it for the 572 legacy screenshots, and a pull request that
  changes none of those files cannot change a screenshot. The job runs and passes, rather than the workflow being
  filtered by paths, because a required check from a workflow that does not run stays pending. Every push to `main`
  is still compared, so a screenshot that changes through a file outside the list fails on `main`.
- **Decided by**: Mirza Merdovic
- **Revisit when**: A screenshot changes through a file outside the list.
- **Issue**: #91

## D-16 Visual comparison required on main

- **Date**: 2026-12-04
- **Decision**: Branch protection on `main` requires the check `compare` from GitHub Actions ("Visual / compare") to
  pass. It does not require the branch to be up to date, a review, or that admins follow the rule. Force pushes to
  and deletion of `main` are blocked. CI's `check` is not required. This is the branch protection that D-12 left
  open.
- **Reason**: Component pull requests must leave the legacy screenshots unchanged until cutover, and a required check
  stops a merge that changes them. D-15 lets every pull request report the check. Admins keep the bypass because
  `GITHUB_TOKEN` opens the "Version packages" pull request and baseline pull requests against `main`, and GitHub
  runs no checks on those.
- **Decided by**: Mirza Merdovic
- **Revisit when**: The bypass gets used for pull requests other than those two; CI's `check` should also block
  merges; the Release workflow opens its pull request with a token that triggers checks.
- **Issue**: the pull request that adds this entry
