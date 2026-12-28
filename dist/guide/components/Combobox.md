# Combobox

One value from a list long enough to search: typing filters it, the arrows move, Enter chooses; an option may have a second line and an icon.

**You provide** `options` (`[{ value, label, description?, icon?, keywords?, disabled? }]`), `value` / `defaultValue`, `onChange` (the value, or `null`); `error`; `placeholder`, `searchPlaceholder`, `emptyText`, `align` (`start` · `end`), `disabled`, `className` (`w-full` in a form, 256px wide otherwise). Its name, which names its search and its list too: a `Field` beside it (`htmlFor` and its `id`) or a `FormItem`, else `aria-label` / `aria-labelledby`. In a form: `name`, the value chosen (empty while none is). `id`, `ref` (its button), `aria-describedby`, `aria-invalid`, as a native control takes them.

```tsx
<Field label="Country" htmlFor="country">
  <Combobox id="country" options={COUNTRIES} value={country} onChange={setCountry} placeholder="Choose a country" className="w-full" />
</Field>
```

- It takes its label beside it (`Field htmlFor`), never around it: a label would pass the clicks of its options on to it.
- An option is found by its label, its description and its `keywords` ("dollar" finds USD).
- It has no `error` of its own: its `Field` says what is wrong. Several values are a `MultiSelect`; a short list, a `Select`.
- At each letter the choices are there at once; only the list's edge glides to their height.

## Accessibility

Its button is a combobox named by its label, which says the value chosen and that it opens a list. Open, the focus is in its search, named as the button is, which says the option the arrows are on and whether it is the one chosen. An option that cannot be chosen is said dimmed, and the arrows pass it by. When its search finds nothing, the list is empty and "No results." (`emptyText`) is shown beside it, describing it, and said to a screen reader once, as MultiSelect says it.

| Key | What it does |
|---|---|
| Enter, Space, ↓, ↑ | On its button: open the list, the focus in its search |
| Letters | Typed in the search: filter the list |
| ↓, ↑ | The next option, or the one before; past the last, the first again |
| Home, End | The first option, the last |
| Enter | Chooses the option and closes the list, the focus back on the button |
| Escape, Tab | Close the list without a change, the focus back on the button |

## Import

```tsx
import { Combobox } from 'ioiti-ui'
```

## Props

### Combobox

| Prop | Type | Default | What it does |
|---|---|---|---|
| `options` | `ComboboxOption[]` | required |  |
| `value` | `string \| null` |  |  |
| `defaultValue` | `string \| null` | `null` |  |
| `onChange` | `(value: string \| null) => void` |  | Told of the value chosen, as every control of the package is (`onChange`). |
| `placeholder` | `string` |  | What it says while nothing is chosen; the provider's language's by default ("Select…"). |
| `searchPlaceholder` | `string` |  | Its search's placeholder; the provider's language's by default ("Search…"). |
| `emptyText` | `string` |  | What its list says when its search finds nothing; the provider's language's by default ("No results."). |
| `align` | `start` · `end` | `"start"` |  |
| `disabled` | `boolean` |  |  |
| `className` | `string` |  |  |
| `aria-label` | `string` |  |  |
| `id` | `string` |  | The trigger's id, for a `<label htmlFor>`; in a FormItem, the item's. |
| `name` | `string` |  | The name its value is sent under with a form (a hidden input): the option chosen's, empty while none is. |
| `aria-labelledby` | `string` |  | The id of what names it (and its search, its list). A Field's label names it without it. |
| `aria-describedby` | `string` |  | Read out with it: what a Field around it says under it (its description, its error). |
| `aria-invalid` | `boolean \| "true" \| "false"` |  | Marked invalid, as a Field with an error marks it: drawn as `error`. |
| `error` | `boolean` |  | The choice is wrong (or missing): the trigger's border in the error's colour, and said. |
| `ref` | `Ref<HTMLButtonElement>` |  | Its trigger (the button that shows the value), to focus it. |

## Examples

Each is a file, written as an application would write it.

- **Typed into, then chosen** (`../examples/forms/combobox/countries.tsx`): One value from a list long enough to search: typing filters it, the arrows move, Enter chooses. Each option may have a second line.
- **Found by other words** (`../examples/forms/combobox/keywords.tsx`): An option with an icon, found by words it does not show (keywords): “dollar” finds the US dollar, “chf” the Swiss franc. Its search and its empty list in the page’s words.
- **Disabled and missing** (`../examples/forms/combobox/states.tsx`): Disabled, its value stays readable; a value missing is said by its Field, under it.
