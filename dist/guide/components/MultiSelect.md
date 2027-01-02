# MultiSelect

Several values from a list, each a chip in the field: typing filters the list; options may be in groups, with a second line; what is typed may become a value of its own, a tag.

**You provide** `options` (`[{ value, label, description?, group?, disabled? }]`), `value` / `defaultValue` / `onChange` (an array of values); `placeholder`, `maxChips` (chips shown before "+N"), `max` (values at most: the list says so past it), `onCreateOption` (given the text typed, it gives the option made, or its value), `emptyText`, `disabled`, `error`. Its name: a `Field` or a `FormItem` around it, else `label`. In a form: `name`, each value chosen sent under it, in order. `id`, `ref` (the field typed into), `aria-label`, `aria-labelledby`, `aria-describedby`, `aria-invalid`, as an input takes them.

```tsx
<Field label="Customers" htmlFor="customers">
  <MultiSelect id="customers" options={CUSTOMERS} defaultValue={['brun', 'acme', 'vega']} maxChips={2} placeholder="Choose customers" />
</Field>
```

- A `Field`'s label, around it or beside it (`htmlFor`), names the field typed into, and a click on the label leads there, never to a chip. One value from a list is a `Select` or a `Combobox`.
- The field has the look of the form's `Input`, its border the accent's `brand` in focus; the list floats in the document's body, `surface` ground, `border`, `radius-xl`, `glass-float` under glass.
- A name longer than the field is cut in its chip, its × in reach: it is whole in the list, ticked, and in the name of its ×.
- A value chosen fades in and one removed fades out, the others giving it its place or closing up, and the field glides to its lines. The list is there at once at each letter; only its edge glides.

## Accessibility

Its field is a combobox named by its label, which keeps the focus and says the option the arrows are on, ticked or not, under its group's name; the arrows go through the options as the list draws them, group by group. Past `max`, the list says so above its options, in words that describe each option they hold back (said dimmed, and why) and are said to a screen reader once, as they come to be. When nothing matches, the list is empty and "Nothing matches" (`emptyText`) is shown beside it, describing it, and said to a screen reader once, as it comes to be: reading the field, it would hear nothing of the list. The chips are read before the field, their × no stop of the keyboard: the keys untick a value in the list, or take the last one back with Backspace. Clear, a button after the field, empties it.

| Key | What it does |
|---|---|
| Tab | Into the field: opens the list. Out of it: closes the list |
| Letters | Typed: filter the list |
| ↓, ↑ | Open the list; open, the next option or the one before as the list draws them, round from the last to the first |
| Home, End | The list open: the first option, the last; closed, the start or the end of what is typed |
| Enter | Ticks the option, or unticks it, the list staying open; with `onCreateOption`, makes a value of what is typed |
| Backspace | In an empty field: removes the last value |
| Escape | Closes the list; closed, empties what was typed |

## Import

```tsx
import { MultiSelect } from 'ioiti-ui'
```

## Props

### MultiSelect

| Prop | Type | Default | What it does |
|---|---|---|---|
| `options` | `MultiSelectOption[]` | required |  |
| `value` | `string[]` |  |  |
| `defaultValue` | `string[]` | `[]` |  |
| `onChange` | `(value: string[]) => void` |  |  |
| `label` | `string` |  | Its name for a screen reader, where no `<label htmlFor>` names it. |
| `id` | `string` |  | Its field's id (the input's), for a `Field htmlFor`; in a FormItem, the item's. |
| `name` | `string` |  | The name its values are sent under with a form: one each, in the order chosen, a hidden input each with this name; none while nothing is chosen. |
| `placeholder` | `string` |  | What it says while nothing is chosen; the provider's language's by default ("Choose…"). |
| `onCreateOption` | `(text: string) => MultiSelectOption \| string \| void` |  | What is typed may become a value of its own (a tag): given the text, it gives the option made, or its value. Without it, only the options can be chosen. |
| `maxChips` | `number` |  | Chips shown before "+N" says how many more. |
| `max` | `number` |  | At most this many values: past it, the options not chosen cannot be, and the list says why. |
| `disabled` | `boolean` | `false` |  |
| `error` | `boolean` | `false` |  |
| `aria-label` | `string` |  | Its name, as `label`. |
| `aria-labelledby` | `string` |  | The id of what names it (and its list): a heading, a label elsewhere. A Field's label names it without it. |
| `aria-describedby` | `string` |  | Read out with it: what a Field around it says under it (its description, its error). |
| `aria-invalid` | `boolean \| 'true' \| 'false'` |  | Marked invalid, as a Field with an error marks it: drawn as `error`. |
| `emptyText` | `string` |  | What the list says when nothing matches; the provider's language's by default ("Nothing matches"). |
| `className` | `string` |  |  |
| `ref` | `Ref<HTMLInputElement>` |  | Its field (the input typed into, among the chips), to focus it. |

## Examples

Each is a file, written as an application would write it.

- **Grouped, with a second line** (`../examples/choices/multi-select/customers.tsx`): Several values from a list, each a chip: typing filters the list, the arrows move, Enter ticks or unticks, Backspace in an empty field removes the last chip. Two chips shown, then “+N”.
- **Tags typed as they come** (`../examples/choices/multi-select/tags.tsx`): What is typed and is not in the list becomes a value of its own, a tag.
- **A long list, three at most** (`../examples/choices/multi-select/many.tsx`): Forty cities, found by typing; three at most (max): past it the others wait, and the list says why.
- **Disabled and wrong** (`../examples/choices/multi-select/states.tsx`): Disabled, its chips stay readable and cannot be removed; wrong, its border is in the negative colour and its Field says why.
