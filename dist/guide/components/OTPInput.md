# OTPInput

A one-time code, one box per digit: a password manager's or a phone's autofill fills every box, as a paste does.

**You provide** `aria-label` ("One-time code"; a `Field` or a `FormItem` around it names it), `length` (6 by default), `value` / `defaultValue`, `onChange`, `onComplete` (the code, once every box is filled); `id` for a `<label htmlFor>` (its first box's), `className` for the row (`grid grid-cols-6 gap-2`), `boxClassName`, `disabled`, `autoFocus`, `error` (every box's border in `negative`; a `Field` with an error gives it). In a form: `name`, its digits sent. `ref` (its first box), `aria-labelledby`, `aria-describedby`, `aria-invalid`, as a native control takes them.

```tsx
<OTPInput length={6} aria-label="One-time code" className="grid grid-cols-6 gap-2" onComplete={verify} />
```

- The first box asks for `one-time-code`, so the code offered by the system fills them all.
- The boxes have the look of the form's `Input`, 48px high, the one in focus bordered in the accent's `brand`.
- `autoFocus` only where the code is the page's one question (a sign-in's second step).

## Accessibility

A group named by its label ("One-time passcode" by default), each box a field of its own named by its place ("Digit 2 of 6"), all said invalid with `error`. Each box is a stop of the keyboard.

| Key | What it does |
|---|---|
| A digit | Fills the box, the focus going on to the next |
| Backspace | Empties the box; in an empty box, goes back to the one before and empties it |
| ←, → | The box before, the next |
| ⌘V (Ctrl+V) | A code pasted fills every box |

## Import

```tsx
import { OTPInput } from 'ioiti-ui'
```

## Props

### OTPInput

| Prop | Type | Default | What it does |
|---|---|---|---|
| `length` | `number` | `6` |  |
| `value` | `string` |  |  |
| `defaultValue` | `string` | `''` | The code it starts with, the boxes holding it then (`value` held by the page instead). |
| `onChange` | `(value: string) => void` |  |  |
| `onComplete` | `(value: string) => void` |  |  |
| `autoFocus` | `boolean` | `false` |  |
| `disabled` | `boolean` | `false` |  |
| `error` | `boolean` | `false` | The code is wrong or incomplete: every box's border in the error's colour, and said (`aria-invalid`). |
| `className` | `string` |  |  |
| `boxClassName` | `string` |  |  |
| `aria-label` | `string` |  | The group's name; a Field's label, else the provider's language's by default ("One-time passcode"). |
| `aria-labelledby` | `string` |  | The id of what names the group: a heading. A Field's label names it without it. |
| `aria-describedby` | `string` |  | Read out with it: what a Field around it says under it (its description, its error). |
| `aria-invalid` | `boolean \| 'true' \| 'false'` |  | Marked invalid, as a Field with an error marks it: drawn as `error`. |
| `id` | `string` |  | The id of the first box, so that a `<label htmlFor>` leads to it; in a FormItem, the item's. |
| `name` | `string` |  | The name its code is sent under with a form (a hidden input): its digits, as `onChange` gives them. |
| `ref` | `Ref<HTMLInputElement>` |  | Its first box, where the code is typed, to focus it. |

## Examples

Each is a file, written as an application would write it.

- **A code, then what it is** (`../examples/forms/otp-input/complete.tsx`): A one-time code: a password manager’s or a phone’s autofill fills every box, as a paste does. onComplete hears it once every box is filled.
- **A wrong code** (`../examples/forms/otp-input/refused.tsx`): A code refused: its boxes bordered in the negative colour, why under them, and a way to ask for another.
- **Disabled while checked** (`../examples/forms/otp-input/checking.tsx`): Once filled, the boxes are disabled while the code is checked, then the page says what came of it.
