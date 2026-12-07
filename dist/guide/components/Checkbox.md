# Checkbox

A box to tick, its mark drawing itself; indeterminate while some of what it stands for is ticked.

**You provide** `label`, `checked` / `defaultChecked`, `onChange`; `description` under the label; `indeterminate`; `disabled` (say why with a description or a `Hint`); `error` for a box that must be ticked.

```tsx
<Checkbox label="Keep me signed in" description="On this browser only" defaultChecked />
```

- For a setting that applies at once, use a `Switch`; a checkbox is ticked and then saved or submitted.
- Checked, it fills with `primary`, the accent's `brand` where one is chosen.

## Accessibility

The browser's own checkbox, named by its label and described by its description: said ticked, not ticked, or mixed while `indeterminate`, and invalid with `error`.

| Key | What it does |
|---|---|
| Space | Ticks it, or unticks it |

## Import

```tsx
import { Checkbox } from 'ioiti-ui'
```

## Props

### Checkbox

| Prop | Type | Default | What it does |
|---|---|---|---|
| `label` | `ReactNode` |  |  |
| `description` | `string` |  |  |
| `indeterminate` | `boolean` | `false` | Indeterminate visual state |
| `error` | `boolean` | `false` | It must be ticked (terms to accept): an empty box's border in the error's colour, and said (`aria-invalid`). |

And what a `<input>` takes.

## Examples

Each is a file, written as an application would write it.

- **Over a list of others** (`../examples/choices/checkbox/select-all.tsx`): A box over others, indeterminate while some of them are ticked, as a table’s header is: a press ticks them all, or none.
- **Described, or disabled** (`../examples/choices/checkbox/descriptions.tsx`): Its mark draws itself and the box settles with a small pop. A description under its label; disabled, it says why there.
- **Required, and not ticked** (`../examples/choices/checkbox/required.tsx`): A box the form cannot be sent without: on submit, what is missing is said under it, in the negative colour.
