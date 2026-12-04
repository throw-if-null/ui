# Native markup contract

The native API is HTML that the consumer writes and the package stylesheet styles. A component whose behavior
HTML does not provide also has a controller, which follows [`controller-lifecycle.md`](controller-lifecycle.md).
[`DECISIONS.md`](../DECISIONS.md) D-01 defines the public contract: which classes, configuration attributes, state
and events it includes. [`component-inventory.md`](migration/component-inventory.md) section 3 maps each state hook
of the Base UI markup to its native replacement. The native API is not published yet. It replaces the React API in
1.0.0 (D-03).

## Unchanged from 0.7

The native API keeps these parts of 0.7 as they are (D-01):

- The cascade layer `ui`, which holds all package CSS. README's
  [Cascade layers and Tailwind](../README.md#cascade-layers-and-tailwind) says how to order it with the consumer's
  layers.
- The root styling in [`src/tokens/tokens.css`](../src/tokens/tokens.css): the text color, background, body font and
  line height of the root element. It uses `:where(:root)`, which has zero specificity, so a consumer rule on `html`
  overrides it.
- The theme attributes `data-theme`, `data-palette` and `data-mode`, with the values and defaults that README's
  [Use](../README.md#use) lists.
- The semantic token names that README's [Tokens and themes](../README.md#tokens-and-themes) lists.

## Component page template

Each native component has one documentation page in the native Storybook, `.storybook-native/<Component>.mdx`,
which `<Meta of={…} />` attaches to the component's stories. Copy the template below and replace each placeholder in
angle brackets. Leave out a section marked "Only" when it does not apply. Storybook's MDX does not render Markdown
tables, so write the table as an HTML `<table>`. Link to `DECISIONS.md`, the controller lifecycle and README for what
they define instead of restating it.

~~~markdown
# <Component>

<What the component is, in one sentence. Whether it has a controller.>

## Markup

```html
<The canonical markup a consumer copies: the smallest complete example, with every required part and
attribute.>
```

<One more example for each variant or option that changes the structure.>

## Classes and attributes

| Name | On | Values | Default | Owner |
|---|---|---|---|---|
| `ui-<component>` | `<element>` | | | consumer |

<One row for each public class, configuration attribute, native or ARIA state that the CSS reads, and custom
property a consumer may set. The owner is the consumer or the controller (D-01). Name the IDs and relationships
the consumer supplies, such as the target of `aria-labelledby`.>

## Accessible name and keyboard

<The role, and how the component gets its accessible name. Each key, what it does, and whether the browser or the
controller handles it.>

## Forms

<Only for a form control: the name and value it submits, reset, and validation.>

## Without JavaScript

<What works before the controller is created, or when its script does not load.>

## Controller

<Only for a component with a controller.>

- Import: `import { create<Component> } from '<entry>'`.
- `create<Component>(root, options)`: each option with its type, default and valid range.
- Each method of the handle, and what it changes.
- Each `ui:` event: when it fires, and the type of its `detail`.
- The attributes the controller adds.
- Each error code, with its category and the mistake that raises it.

The controller follows the native controller lifecycle (`docs/controller-lifecycle.md`).

## Browser caveats

<Behavior that differs between browsers at the D-02 floor, and each progressive enhancement with its fallback.>

## Migrating from 0.7

<The React usage and the markup that replaces it, side by side. Each 0.7 prop that has no native equivalent, and
what replaces it.>
~~~
