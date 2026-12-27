# Switch

A setting that takes effect when it is turned: on or off, with its label and what it does.

**You provide** `label`, `description`, `checked` / `defaultChecked`, `onChange`, `disabled`. In a form: `name`, sent while on as a checkbox is (its `value`, `on` by default), `required`. Without a label of its own: `aria-label` / `aria-labelledby`, or a `Field` or a `FormItem` around it. `id`, `ref` (its button), `aria-describedby`, `aria-invalid`, as a native control takes them.

```tsx
<Switch label="Weekly summary" description="Every Monday, by email" checked={weekly} onChange={setWeekly} />
```

- On, the track is `primary` (the accent's `brand` with one). The label says what is on, not "Enable …".
- In a `Field` or a `FormItem`, the field's label names it and its description and its error are read out with it, as with an `Input`.
- One of two to five choices that need a description each is a `RadioGroup`; short choices in a row are a `SegmentedControl`.

## Accessibility

A switch (`role="switch"`), said on or off, named by its label and described by its description; a press on them turns it too.

| Key | What it does |
|---|---|
| Space, Enter | Turns it on, or off |

## Import

```tsx
import { Switch } from 'ioiti-ui'
```

## Props

### Switch

| Prop | Type | Default | What it does |
|---|---|---|---|
| `checked` | `boolean` |  |  |
| `defaultChecked` | `boolean` | `false` |  |
| `disabled` | `boolean` | `false` |  |
| `onChange` | `(checked: boolean) => void` |  |  |
| `label` | `ReactNode` |  |  |
| `description` | `string` |  |  |
| `className` | `string` |  |  |
| `id` | `string` |  | The switch's id, for a `<label htmlFor>` elsewhere; in a FormItem, the item's, which its FormLabel names. |
| `name` | `string` |  | The name it is sent under with its form while on, as a checkbox is; nothing is sent while off. |
| `value` | `string` | `'on'` | What it sends under its `name` while on. |
| `required` | `boolean` |  | It must be on (`aria-required`): the page checks it, and says so. |
| `aria-label` | `string` |  | Its name, where no label names it (its own, a Field's, a FormLabel). |
| `aria-labelledby` | `string` |  | The id of what names it: a heading, a label elsewhere. |
| `aria-describedby` | `string` |  | The ids of what is read out with it, after its description; a Field or a FormItem around it adds its own. |
| `aria-invalid` | `boolean \| 'true' \| 'false'` |  | Marked invalid, as a Field or a FormItem in error marks it. |
| `ref` | `Ref<HTMLButtonElement>` |  | The switch itself (its button), to focus it. |

## Examples

Each is a file, written as an application would write it.

- **Settings that apply at once** (`../examples/choices/switch/settings.tsx`): A setting that takes effect when it is turned: its label says what is on, its description what it does. The page holds each value and says it.
- **Disabled** (`../examples/choices/switch/disabled.tsx`): On or off, it cannot be turned: its description says why.
