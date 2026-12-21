# Input

A field that takes a line of text: a name, an address, an amount and its unit, a password, a search.

**You provide** what an `<input>` takes (`type`, `value` / `defaultValue`, `onChange`, `placeholder`, `inputMode`, `autoComplete`, `disabled`, `readOnly`); `prefix` / `suffix` for a unit in the field; `leftIcon` / `rightIcon` (a lucide icon, `size-3.5`); `error` for its border in the negative colour (a `Field` with an error gives it); `showPasswordToggle` with `type="password"`.

```tsx
<Field label="Timeout" description="How long a request may take before it is given up">
  <Input inputMode="numeric" defaultValue="250" suffix="ms" />
</Field>
<Input type="password" autoComplete="new-password" showPasswordToggle />
```

- It goes under its label in a `Field`, which says what is wrong under it: `error` on the field marks its border only.
- A unit goes in the field (`prefix` "€", "https://"; `suffix` "ms", "kg"), not in the label: the text keeps clear of it, and a screen reader hears it with the field.
- 40px high, its text `field-value` (16px on a phone, where a smaller field zooms the page in when it takes the focus; 14px from 640px), `radius-lg`; in focus its border darkens, the accent's `brand` with one, and no ring is drawn.
- A number changed by steps is a `NumberInput`; several lines, a `Textarea`.

## Import

```tsx
import { Input } from 'ioiti-ui'
```

## Props

### Input

| Prop | Type | Default | What it does |
|---|---|---|---|
| `leftIcon` | `ReactNode` |  | Optional icon rendered at the start of input |
| `rightIcon` | `ReactNode` |  | Optional icon rendered at the end of input |
| `prefix` | `ReactNode` |  | A unit before the value, inside the field ("€", "https://"): the text keeps clear of it, and a screen reader hears it. |
| `suffix` | `ReactNode` |  | A unit after the value, inside the field ("ms", "kg", "%"). |
| `error` | `string \| boolean` |  | Pass an error message or boolean to trigger danger styling |
| `showPasswordToggle` | `boolean` | `false` | For type="password", automatically provide a show/hide toggle icon |

And what a `<input>` takes.

## Examples

Each is a file, written as an application would write it.

- **Units before and after** (`../examples/forms/input/units.tsx`): A unit goes in the field, not in its label: before the value (prefix) or after it (suffix). The text keeps clear of it, and a screen reader hears it with the field.
- **With an icon** (`../examples/forms/input/icons.tsx`): An icon before the value says what kind of value it is (a search, an address); one after it, a lock on a value that cannot be changed.
- **A password** (`../examples/forms/input/password.tsx`): showPasswordToggle shows what is typed, at a press of its eye. Two fields that must match say so under the second.
- **Disabled and wrong** (`../examples/forms/input/states.tsx`): Disabled, it is faded and its description says why; wrong, its border is in the negative colour and its Field says how to put it right.
