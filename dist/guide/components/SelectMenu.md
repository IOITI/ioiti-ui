# SelectMenu

One value from a short list that springs open under its button, each option with a second line if it needs one.

**You provide** `options` (`[{ value, label, description?, disabled? }]`), `value` / `defaultValue`, `onChange` (told of a change only); `label` (shown over it, its name), or a `Field` or a `FormItem` around it, or `aria-label` / `aria-labelledby`; `placeholder`, `error` (the words under it, which describe it), `disabled`. In a form: `name`, the value chosen (empty while none is). `id` (for a `Field htmlFor`), `ref` (its button), `aria-describedby`, `aria-invalid`, as a native control takes them.

```tsx
<SelectMenu label="Plan" defaultValue="team" options={[
  { value: 'solo', label: 'Solo', description: 'One user' },
  { value: 'team', label: 'Team', description: 'Up to ten users' },
  { value: 'company', label: 'Company', description: 'Unlimited', disabled: true },
]} />
```

- The button is 40px high on `surface` with `border`; the list floats in the document's body under it, or above it where there is more room, as wide as it, on `surface`, `shadow-elevated`, `glass-float` under glass, the option chosen ticked in the accent's `brand-text`.
- A long list, or one typed into, is a `Select` or a `Combobox`; several values, a `MultiSelect`.
- Formerly `SpringSelect`, removed in 1.0: `npx ioiti-ui-codemod` rewrites it.

## Accessibility

Its button is a combobox that keeps the focus: a screen reader hears its label, the value chosen and whether its list is open, then the option the keys are on, selected or not. An option that cannot be chosen is said dimmed, and the keys pass it by. Its `error` is said as it comes, and read with the button after.

| Key | What it does |
|---|---|
| ↓, ↑, Enter, Space | Closed: open the list on the option chosen |
| ↓, ↑ | Open: the next option, or the one before, stopping at the ends |
| Home, End | The first option, the last (opening the list) |
| Page Down, Page Up | Ten options on, or back |
| A letter | The next option that starts with it, or with the letters typed together (opening the list) |
| Enter, Space, Alt+↑ | Open: choose the option and close the list |
| Tab | Open: chooses the option, and goes on |
| Escape | Closes the list without a change, the focus staying on the button |

## Import

```tsx
import { SelectMenu } from 'ioiti-ui'
```

## Props

### SelectMenu

| Prop | Type | Default | What it does |
|---|---|---|---|
| `options` | `SelectMenuOption[]` | required | Option list |
| `value` | `string` |  | Currently selected value (controlled) |
| `defaultValue` | `string` |  | Default selected value (uncontrolled) |
| `placeholder` | `string` |  | Placeholder when no value is selected. ioiti-ui: the provider's language's by default ("Select…"). |
| `onChange` | `(value: string) => void` |  | Change handler |
| `label` | `string` |  | Visible label |
| `disabled` | `boolean` | `false` | Disabled state |
| `error` | `string` |  | Error message |
| `className` | `string` |  | Custom class name for the root |
| `id` | `string` |  | The trigger's id, for a `<label htmlFor>` (a `Field htmlFor`); in a FormItem, the item's. |
| `name` | `string` |  | The value is sent with the form around it under this name (a hidden input), empty while none is chosen. |
| `aria-label` | `string` |  | Its name, where no `label` is shown. |
| `aria-labelledby` | `string` |  | The id of what names it, in place of its `label`. A Field's label names it without it. |
| `aria-describedby` | `string` |  | Read out with it: what a Field around it says under it (its description, its error). |
| `aria-invalid` | `boolean \| 'true' \| 'false'` |  | Marked invalid, as a Field with an error marks it: drawn as `error`. |
| `ref` | `Ref<HTMLButtonElement>` |  | Its trigger (the button that shows the value), to focus it. |

## Examples

Each is a file, written as an application would write it.

- **A short list, described** (`../examples/choices/select-menu/plan.tsx`): One value from a short list that springs open under its button, each option with a second line; one not possible stays in the list.
- **Empty, wrong, disabled** (`../examples/choices/select-menu/states.tsx`): Its placeholder until a value is chosen; its error under it; disabled, its value stays readable.
