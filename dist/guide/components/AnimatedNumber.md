# AnimatedNumber

A figure whose digits roll to each new value: a count that changes in front of the reader, a total recomputed. Plain text where motion is reduced.

**You provide** `value`; `decimals`, `useGrouping` (on: "1,250"), `compact` ("1.2K"), `prefix` and `suffix` (" orders"); or `text`, the value as the application's formats write it (`formatMoney`), whose digits roll while the rest stays.

```tsx
<AnimatedNumber value={orders} className="text-3xl font-semibold" />
<AnimatedNumber value={total} text={formatMoney(total, 'EUR')} />
```

- Digits of one width (`tabular-nums`) on the baseline of the text around them; its colour is the text's.
- A screen reader hears the value once, as text: the rolling digits are hidden from it.
- Only for a figure that changes while it is read; a figure that comes with the page is plain text. A signed change that rolls is a `SignedValue` with `animate`; a figure that flashes its tone as it changes, a `LiveValue`.

## Import

```tsx
import { AnimatedNumber } from 'ioiti-ui'
```

## Props

### AnimatedNumber

| Prop | Type | Default | What it does |
|---|---|---|---|
| `value` | `number` | required | Numeric value to animate to |
| `decimals` | `number` | `0` | Number of decimal places (default: 0) |
| `prefix` | `string` | `''` | Prepend text or currency symbol (e.g. "$", "+") |
| `suffix` | `string` | `''` | Append text (e.g. "%", " users", "ms") |
| `text` | `string` |  | The value as written (the application's formats: sign, currency and %), in place of the formatting below: its digits roll, the rest stays. |
| `stiffness` | `number` | `170` | Spring physics stiffness |
| `damping` | `number` | `22` | Spring physics damping |
| `mass` | `number` | `0.6` | Mass of spring |
| `useGrouping` | `boolean` | `true` | Format as locale string (e.g. "1,250") |
| `compact` | `boolean` | `false` | Compact notation (ioiti-ui: as the interface's locale writes it, e.g. 1.2m, 45k in British English) |
| `className` | `string` |  | Custom class name |

## Examples

Each is a file, written as an application would write it.

- **A count that changes** (`../examples/figures/animated-number/counter.tsx`): Its digits roll to each new value, in digits of one width; a screen reader hears the value once.
- **Its formats** (`../examples/figures/animated-number/formats.tsx`): decimals, compact, a prefix or a suffix; or text, written by the application’s formats, whose digits roll while the rest stays.
