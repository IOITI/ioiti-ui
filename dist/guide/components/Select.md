# Select

One value from a short list, in the browser's own select: a status, a carrier, a priority.

**You provide** `options` (`[{ value, label, disabled? }]`), or `<option>` and `<optgroup>` as children; what a `<select>` takes (`value` / `defaultValue`, `onChange`, `name`, `required`, `disabled`); `error` for its border in the negative colour.

```tsx
<Field label="Status">
  <Select options={[{ value: 'open', label: 'Open' }, { value: 'done', label: 'Done' }]} defaultValue="open" />
</Field>
```

- With no value yet, a first option of value `''`, disabled, asks for a choice ("Choose a carrier").
- It has the look of the `Input`, a chevron at its end; its list is the system's, at home on a phone.
- A list to search is a `Combobox`; options with a second line, a `SelectMenu`; several values, a `MultiSelect`.

## Accessibility

The browser's own `<select>`, named by its label and read with its description and its error: its list and its keys are the system's, as every select's on that computer (a letter typed goes to the option it starts).

## Import

```tsx
import { Select } from 'ioiti-ui'
```

## Props

### Select

| Prop | Type | Default | What it does |
|---|---|---|---|
| `options` | `SelectOption[]` | `[]` |  |
| `error` | `string \| boolean` |  |  |

And what a `<select>` takes.

## Examples

Each is a file, written as an application would write it.

- **From a list** (`../examples/forms/select/options.tsx`): The browser’s own list: options given as data, one of them disabled; a first option that cannot be chosen asks for a choice.
- **Groups, its value beside it** (`../examples/forms/select/groups.tsx`): Options as children, in groups; its value held by the page and said beside it.
- **Disabled and wrong** (`../examples/forms/select/states.tsx`): Disabled, its value stays readable; wrong, its border is in the negative colour and its Field says what to choose.
