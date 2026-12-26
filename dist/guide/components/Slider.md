# Slider

A value along a scale (`Slider`), or a range between two (`RangeSlider`), its value said in words.

**You provide** `label` (or a `Field` or a `FormItem` around it, which names it), `min`, `max`, `step`, `value` / `defaultValue`, `onChange`, `format(value)` for the words; `ticks` (`true`, or `[{ value, label }]`); `levels` (`[{ from, to, tone: 'success' | 'warning' | 'danger' }]`) to show where a value is safe or too far; `showInput` for a field beside it. In a form: `name`, its value sent (a `RangeSlider`'s two, the lower first). `id`, `ref` (its range input; a `RangeSlider`'s first thumb), `aria-label`, `aria-labelledby`, `aria-describedby`, `aria-invalid`, as a range input takes them.

```tsx
<Slider label="Risk per order" defaultValue={1.5} min={0} max={5} step={0.5}
  format={(v) => `${v.toFixed(1)}%`}
  levels={[{ from: 0, to: 2, tone: 'success' }, { from: 2, to: 3.5, tone: 'warning' }, { from: 3.5, to: 5, tone: 'danger' }]} />
```

- A precise value is typed: give it `showInput`, or use a `NumberInput`.
- Dragged, the thumb is under the finger; a press on the track or a key sends it there in 200 ms. The value is the new one from the first moment.

## Accessibility

The browser's range input, named by its label, its value said in words (`format`: "1.5%", not "1.5"). A `RangeSlider` is two of them, its lower thumb then its upper, named by the label and their end ("Price, from", "Price, to"), neither passing the other.

| Key | What it does |
|---|---|
| →, ↑ | One `step` more |
| ←, ↓ | One `step` less |
| Page Up, Page Down | A tenth of the scale more, or less (a `step` at least) |
| Home, End | Its least value, its greatest |
| Tab | From the lower thumb to the upper, then to its field (`showInput`) |

## Import

```tsx
import { Slider, RangeSlider } from 'ioiti-ui'
```

## Props

### Slider

| Prop | Type | Default | What it does |
|---|---|---|---|
| `value` | `number` |  |  |
| `defaultValue` | `number` |  |  |
| `onChange` | `(value: number) => void` |  |  |
| `showInput` | `boolean` | `false` | A field beside it, to type the value. |
| `id` | `string` |  | Its range input's id, for a `<label htmlFor>`; in a FormItem, the item's. |
| `name` | `string` |  | The name its value is sent under with a form (its range input's own): the number as code writes it ("2.5"). |
| `ref` | `Ref<HTMLInputElement>` |  | Its range input, to focus it. |
| `label` | `ReactNode` |  | What it sets, shown above it: "Risk per trade". Left out in a Field, whose label names it. |
| `aria-label` | `string` |  | Its name for a screen reader, where the label is not text. |
| `aria-labelledby` | `string` |  | The id of what names it, in place of its label: a heading. A Field's label names it without it. |
| `aria-describedby` | `string` |  | Read out with it: what a Field around it says under it (its description, its error). |
| `aria-invalid` | `boolean \| 'true' \| 'false'` |  | Marked invalid, as a Field with an error marks it. |
| `min` | `number` | `0` |  |
| `max` | `number` | `100` |  |
| `step` | `number` | `1` |  |
| `format` | `(value: number) => string` |  | The value in words: "2.5%", "45 min". The provider's number by default, to the step's decimals. |
| `ticks` | `boolean \| number[] \| SliderTick[]` |  | Marks under the track: at every step (`true`), at the values given, or with their labels. |
| `levels` | `SliderLevel[]` | `[]` | Bands of the track in a tone: where a value is safe, to watch, too far. |
| `disabled` | `boolean` | `false` |  |
| `className` | `string` |  |  |

### RangeSlider

| Prop | Type | Default | What it does |
|---|---|---|---|
| `value` | `[number, number]` |  |  |
| `defaultValue` | `[number, number]` |  |  |
| `onChange` | `(value: [number, number]) => void` |  |  |
| `id` | `string` |  | The id of its first thumb (the lower value's range input), for a `<label htmlFor>`; in a FormItem, the item's. |
| `name` | `string` |  | The name its two values are sent under with a form, in order: the lower, then the upper (each thumb's own). |
| `ref` | `Ref<HTMLInputElement>` |  | Its first thumb (the lower value's range input), to focus it. |
| `label` | `ReactNode` |  | What it sets, shown above it: "Risk per trade". Left out in a Field, whose label names it. |
| `aria-label` | `string` |  | Its name for a screen reader, where the label is not text. |
| `aria-labelledby` | `string` |  | The id of what names it, in place of its label: a heading. A Field's label names it without it. |
| `aria-describedby` | `string` |  | Read out with it: what a Field around it says under it (its description, its error). |
| `aria-invalid` | `boolean \| 'true' \| 'false'` |  | Marked invalid, as a Field with an error marks it. |
| `min` | `number` | `0` |  |
| `max` | `number` | `100` |  |
| `step` | `number` | `1` |  |
| `format` | `(value: number) => string` |  | The value in words: "2.5%", "45 min". The provider's number by default, to the step's decimals. |
| `ticks` | `boolean \| number[] \| SliderTick[]` |  | Marks under the track: at every step (`true`), at the values given, or with their labels. |
| `levels` | `SliderLevel[]` | `[]` | Bands of the track in a tone: where a value is safe, to watch, too far. |
| `disabled` | `boolean` | `false` |  |
| `className` | `string` |  |  |

## Examples

Each is a file, written as an application would write it.

- **Ticks and bands** (`../examples/choices/slider/levels.tsx`): A value along a scale, said in words (format): ticks with their labels, bands in a tone where a value is safe, to watch or too far.
- **With a field to type** (`../examples/choices/slider/input.tsx`): showInput puts a field beside it, for a precise value; the page holds it and says it.
- **A range between two** (`../examples/choices/slider/range.tsx`): RangeSlider: two thumbs that cannot cross, ticks at every step (ticks) or at the values given.
- **Disabled** (`../examples/choices/slider/disabled.tsx`): Its value still said, its thumbs still; why, under it.
