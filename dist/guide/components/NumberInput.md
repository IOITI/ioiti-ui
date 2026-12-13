# NumberInput

A number to type, or to change with the arrow keys (ten at a time with Shift) and its − and + buttons: a limit, a quantity, a delay with its unit.

**You provide** `value` / `defaultValue`, `onChange`, `min`, `max`, `step`; `integer` or `precision`; `suffix` / `prefix` for the unit. Its name: a `Field` or a `FormItem` around it, which describes it and marks it too, else `label`. In a form: `name`, the number sent as code writes it (`1234.5`), whatever the locale shows. `id`, `ref` (its field), `aria-label`, `aria-labelledby`, `aria-describedby`, `aria-invalid`, as an input takes them.

```tsx
<Field label="Daily limit" htmlFor="daily-limit">
  <NumberInput id="daily-limit" defaultValue={500} min={0} max={5000} step={50} suffix="€" />
</Field>
```

- What is typed stays until the field is left, read as the locale writes numbers and as people type them ("1 234,5" and "1234.5" in French; "1,500" is 1500 in English, "1,5" 1.5); it is shown again in the locale ("1234,5" in French), and keeps to its bounds.

## Accessibility

A spin button named by its label, which says its value with its unit ("500 €") and its bounds. Its − and + are the pointer's: no stop of the keyboard, nor a second control to hear, the arrow keys doing their work.

| Key | What it does |
|---|---|
| ↑, ↓ | One `step` more, or less, within `min` and `max` |
| Shift+↑, Shift+↓ | Ten steps more, or less |
| Page Up, Page Down | Ten steps more, or less |
| Home, End | `min`, `max`, where it has them |

## Import

```tsx
import { NumberInput } from 'ioiti-ui'
```

## Props

### NumberInput

| Prop | Type | Default | What it does |
|---|---|---|---|
| `value` | `number \| null` |  | The value; `null` (or `NaN`) for none, an empty field. |
| `defaultValue` | `number \| null` | `null` |  |
| `onChange` | `(value: number \| null) => void` |  | Each value it holds: `null` once emptied. A value being typed ("1.", "-") is not one yet. |
| `min` | `number` |  |  |
| `max` | `number` |  |  |
| `step` | `number` | `1` | What the arrows and the buttons add or take away (ten times with Shift, Page Up and Page Down). |
| `integer` | `boolean` | `false` | Whole numbers only. |
| `precision` | `number` |  | The digits after the decimal separator it shows once it leaves the field. |
| `prefix` | `ReactNode` |  | A unit before the value, or after it: "€", "ms", "days". |
| `suffix` | `ReactNode` |  |  |
| `label` | `string` |  | Its name for a screen reader, where no `<label htmlFor>` names it. |
| `id` | `string` |  | Its field's id, for a `<label htmlFor>`; in a FormItem, the item's. |
| `name` | `string` |  | The name its value is sent under with a form (a hidden input): the number as code writes it ("1234.5"), whatever the locale shows; empty while there is none. |
| `placeholder` | `string` |  |  |
| `disabled` | `boolean` | `false` |  |
| `error` | `boolean` | `false` | A value that is wrong: its border in the negative colour. |
| `aria-label` | `string` |  | Its name, as `label`. |
| `aria-labelledby` | `string` |  | The id of what names it: a heading, a label elsewhere. A Field's label names it without it. |
| `aria-describedby` | `string` |  | Read out with it: what a Field around it says under it (its description, its error). |
| `aria-invalid` | `boolean \| 'true' \| 'false'` |  | Marked invalid, as a Field with an error marks it: drawn as `error`. |
| `steppers` | `boolean` | `true` | The − and + buttons beside it. |
| `className` | `string` |  |  |
| `ref` | `Ref<HTMLInputElement>` |  | Its field (the input), to focus it. |

## Examples

Each is a file, written as an application would write it.

- **Limits, quantities, delays** (`../examples/forms/number-input/units.tsx`): A number to type, or to change with the arrow keys (ten at a time with Shift) and the − and + buttons, its unit beside it. A comma or a point marks the decimals.
- **Bounds, steps, its value** (`../examples/forms/number-input/bounds.tsx`): What is typed stays until it leaves the field, then keeps to its bounds and its step; emptied, its value is none. Without its buttons for a value rarely nudged.
- **Wrong and disabled** (`../examples/forms/number-input/states.tsx`): Within its bounds and still wrong (more than there is in stock): the page says why under it. Disabled, its buttons are too.
