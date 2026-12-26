# ChangeList

What changes, each from its value before to its value after: a configuration about to be applied, a record edited. What is added says "New", what is removed says "Removed"; screen readers hear "from … to …".

**You provide** `changes` (`[{ label, before?, after?, note? }]`), or `groups` (`[{ title, changes }]`) for changes by part; `label` (the list's name for a screen reader, "Changes to apply"); `numeric` for figures.

```tsx
<ChangeList label="Changes to apply" numeric changes={[
  { label: 'Daily limit', before: formatMoney(500), after: formatMoney(750), note: 'Applies from tomorrow, 00:00' },
  { label: 'Weekly summary', after: 'Every Monday, 08:00' },
]} />
```

- The label in `text-secondary`, the value before struck through in `text-muted`, the value after in `text-primary`; rows apart by `border`.
- Show it before a change is confirmed (in a `Dialog`), or after, to say what was done. A history of versions is a `RecoveryLedger`.
- A row is known by its label: one more makes room, one less closes up, the others glide.

## Import

```tsx
import { ChangeList } from 'ioiti-ui'
```

## Props

### ChangeList

| Prop | Type | Default | What it does |
|---|---|---|---|
| `changes` | `Change[]` | `[]` | The changes, or `groups` of them under their titles. |
| `groups` | `ChangeGroup[]` |  |  |
| `label` | `string` |  | The list's name for a screen reader: "Changes to apply". |
| `numeric` | `boolean` | `false` | The values as figures: digits of one width. |
| `className` | `string` |  |  |

## Examples

Each is a file, written as an application would write it.

- **Before and after** (`../examples/tables/change-list/changes.tsx`): A value changed is struck through, then its new one; what is added says New, what is removed says Removed. Screen readers hear “from … to …”.
- **Changes by part** (`../examples/tables/change-list/groups.tsx`): groups: the changes under the part of the settings they belong to.
- **Before it is confirmed** (`../examples/tables/change-list/before-confirming.tsx`): What a change will do, in the dialog that applies it; or, after it, what was done.
