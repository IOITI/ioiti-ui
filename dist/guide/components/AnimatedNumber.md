# AnimatedNumber

A figure that changes in front of the reader, the digits that changed moving to their new value: up as it rises, down as it falls. Plain text where motion is reduced.

**You provide** `value`; `decimals`, `useGrouping` (on: "1,250"), `compact` ("1.2K"), `prefix` and `suffix` (" orders"); or `text`, the value as the application's formats write it (`formatMoney`), whose digits move while the rest stays. `stiffness`, `damping` or `mass` for a spring in place of the design's curve.

```tsx
<AnimatedNumber value={orders} className="text-3xl font-semibold" />
<AnimatedNumber value={total} text={formatMoney(total, 'EUR')} />
```

- Its places are counted from the last digit: 999.90 that becomes 1,000.30 opens the places it gains, and the others keep theirs.
- A change that comes before the last one has settled (320 ms) is shown at once: the figure never runs behind its value.
- Digits of one width (`tabular-nums`) on the baseline of the text around them; its colour is the text's.
- A screen reader hears the value once, as text: the digits that move are hidden from it.
- Only for a figure that changes while it is read; a figure that comes with the page is plain text. A signed change is a `SignedValue` with `animate`; a figure that shows each change in its tone, a `LiveValue`.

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
| `text` | `string` |  | The value as written (the application's formats: sign, currency and %), in place of the formatting below: the digits that changed move, the rest stays. |
| `stiffness` | `number` |  | Spring physics stiffness. ioiti-ui: given, the digits move on a spring in place of the design's curve, what of it is not given being `springGentle`'s. |
| `damping` | `number` |  | Spring physics damping. ioiti-ui: as `stiffness`. |
| `mass` | `number` |  | Mass of spring. ioiti-ui: as `stiffness`. |
| `useGrouping` | `boolean` | `true` | Format as locale string (e.g. "1,250") |
| `compact` | `boolean` | `false` | Compact notation (ioiti-ui: as the interface's locale writes it, e.g. 1.2m, 45k in British English) |
| `className` | `string` |  | Custom class name |

## Examples

Each is a file, written as an application would write it.

- **A count that changes** (`../examples/figures/animated-number/counter.tsx`): The digits that changed move, up as it rises and down as it falls, in digits of one width; a screen reader hears the value once.
- **A digit more, a digit fewer** (`../examples/figures/animated-number/a-digit-more.tsx`): Its places are counted from the last digit: past a thousand it opens the ones it gains, under it closes them, and the others keep theirs. A change that comes before the last has settled is shown at once.
- **Its formats** (`../examples/figures/animated-number/formats.tsx`): decimals, compact, a prefix or a suffix; or text, written by the application’s formats, whose digits move while the rest stays.
