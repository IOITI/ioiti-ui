# SegmentedControl

Two to five choices shown at once, the chosen one filled as a primary button is, the fill sliding to the next.

**You provide** `label` (for screen readers; or a `Field` or a `FormItem` around it, which names the group), `options` (`[{ value, label, icon?, disabled? }]`), `value` / `defaultValue`, `onChange`; `size`; `fullWidth`. In a form: `name`, the value chosen (nothing while none is, as radios). `id`, `ref` (the group), `aria-label`, `aria-labelledby`, `aria-describedby`, `aria-invalid`, as a radio group takes them.

```tsx
<SegmentedControl label="Period" value={period} onChange={setPeriod}
  options={[{ value: 'day', label: 'Day' }, { value: 'week', label: 'Week' }, { value: 'month', label: 'Month' }]} />
```

- Used as tabs (`role="tablist"`, each option's `panelId` the panel it shows), it switches panels.
- More than five choices, or long labels: a `Select`.

## Accessibility

A radio group named by its `label`, each choice said checked or not; as tabs, a tab list, each tab said selected. One stop of the keyboard: the choice made, or the first that can be; a disabled one is passed by.

| Key | What it does |
|---|---|
| →, ↓ | The next choice, chosen at once; past the last, the first again |
| ←, ↑ | The choice before |
| Home, End | The first choice, the last |
| Space, Enter | Chooses the one that has the focus (the first, while none is chosen) |

## Import

```tsx
import { SegmentedControl } from 'ioiti-ui'
```

## Props

### SegmentedControl

| Prop | Type | Default | What it does |
|---|---|---|---|
| `options` | `SegmentedControlOption<T>[]` | required |  |
| `value` | `T` |  |  |
| `defaultValue` | `T` |  |  |
| `onChange` | `(value: T) => void` |  |  |
| `label` | `string` |  | The group's name for a screen reader: what is chosen ("Period"). Or `aria-labelledby`, a heading's id. |
| `aria-label` | `string` |  | Its name, as `label`. |
| `aria-labelledby` | `string` |  | The id of what names the group: a heading. A Field's label names it without it. |
| `aria-describedby` | `string` |  | Read out with it: what a Field around it says under it (its description, its error). |
| `aria-invalid` | `boolean \| 'true' \| 'false'` |  | Marked invalid, as a Field with an error marks it. |
| `id` | `string` |  | The group's id, for a `<label htmlFor>`; in a FormItem, the item's. |
| `name` | `string` |  | The name its value is sent under with a form (a hidden input), as a radio's: nothing while none is chosen. |
| `size` | `sm` · `md` | `'md'` |  |
| `fullWidth` | `boolean` | `false` | As wide as its container, the segments sharing it. |
| `role` | `radiogroup` · `tablist` | `'radiogroup'` | A choice (`radiogroup`, the default), or the tabs that switch panels (`tablist`). |
| `className` | `string` |  |  |
| `ref` | `Ref<HTMLDivElement>` |  | The group (its `radiogroup` or `tablist` element), which holds its segments. |

## Examples

Each is a file, written as an application would write it.

- **One of a few** (`../examples/choices/segmented-control/period.tsx`): Two to five choices shown at once, the chosen one filled as a primary button is, the fill sliding to the next. The arrow keys move and choose; Tab leaves.
- **Sizes and icons** (`../examples/choices/segmented-control/sizes.tsx`): md on its own, sm in a toolbar; an icon before each label; a choice not possible yet stays in the bar, faded.
- **As wide as its column** (`../examples/choices/segmented-control/full-width.tsx`): fullWidth shares the column between its segments: a phone’s form, a side panel.
- **As tabs, over a panel** (`../examples/choices/segmented-control/tabs.tsx`): role="tablist" switches the panel under it, each segment naming the panel it shows.
