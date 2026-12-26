# Field

A control under its label: the way every page lays out `Input`, `Select`, `Textarea`, `Combobox` and every other control of the package.

**You provide** `label`, the control as `children`; `description` (what the value is for, read out with the field), `error` (what is wrong, in `negative`, read out with the control, which it marks invalid: the package's fields draw it in `negative`); `htmlFor` when the control is a `Combobox` (its label sits beside it).

```tsx
<Field label="Timeout" description="How long a request may take before it is given up">
  <Input inputMode="numeric" defaultValue="250" suffix="ms" />
</Field>
```

- The label is set in `field-label` (`text-secondary`); fields are `surface` with an `input` border, `control-height` tall, `radius-lg`.
- A unit goes in the field (`prefix`, `suffix`), not in the label. An error says how to put it right ("A whole number, from 1 to 99").
- An error unfolds under its field and folds away once it is put right, the fields below making room. No line kept empty for it.
- A field that takes text shows its focus by its caret and border, never a ring.
- The package's controls take the label, the description and the error wherever they are in the Field (in a `Hint`), a `Switch` too; a control from elsewhere takes them as the Field's child. A group is named by the label's words: a `RadioGroup`, a `SegmentedControl` or a `TimeRangePicker`, which the label points to, so that a click on it chooses nothing; an `OTPInput` or a `RangeSlider`, whose first box or thumb a click on the label leads to.

## Import

```tsx
import { Field } from 'ioiti-ui'
```

## Props

### Field

| Prop | Type | Default | What it does |
|---|---|---|---|
| `label` | `ReactNode` | required |  |
| `description` | `ReactNode` |  | What the value is for, or how to write it: under the control, in muted text, read out with it (`aria-describedby`). The label alone names the control. |
| `error` | `ReactNode` |  | What is wrong with the value, under the control: read out with it (`aria-describedby`), and the control marked invalid (`aria-invalid`), which the package's fields draw in the error's colour. |
| `htmlFor` | `string` |  | The control's `id`, for a control that must not sit inside its label: a Combobox (a label passes an option's click on to its field). The label is then beside it, and names it by `htmlFor`; the package's Input, Select, Textarea and switches take it without being given it. |
| `className` | `string` |  |  |
| `children` | `ReactNode` | required | The control: an Input, a Select, a Combobox, a Switch… |

## Examples

Each is a file, written as an application would write it.

- **A control under its label** (`../examples/forms/field/controls.tsx`): The way the pages put a control under its label, every control of the package: a field, a list, a switch, radios and segments, a slider, a day, a code, a value edited in place, a range of time. Each is named by its label, a group by the label’s words; a Combobox takes its label beside it (htmlFor), since a label around it would pass the clicks of its options on to it.
- **What it is for, what is wrong** (`../examples/forms/field/description-and-error.tsx`): What the value is for goes under it, read out with the field, which the label alone names. An error says how to put it right, and goes once it is right.
- **In a narrow column** (`../examples/forms/field/narrow.tsx`): A label or a description longer than its column wraps; the control keeps the column’s width (a phone, a side panel).
