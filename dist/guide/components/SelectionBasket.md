# SelectionBasket

What a table's selection can do: the count, select all, clear, and the actions, a disabled one saying why; it shows while something is selected.

**You provide** `selectedCount`, `totalCount`, `noun` (`['run', 'runs']`; "item(s) selected" in IoitiProvider's language by default, as are the default actions), `actions` (`[{ id, label, icon?, variant?, onClick?, href?, disabled?, title? }]`, `variant` one of `default` · `primary` · `danger`), `onClearSelection`, `onSelectAll`; `allSelected` (when a search hides some), `mode` (`fixed` by default, at the bottom of the window · `sticky` · `contained` · `inline`), `linkComponent`.

```tsx
<SelectionBasket mode="inline" selectedCount={selected.length} totalCount={runs.length} noun={['run', 'runs']}
  onClearSelection={clear} onSelectAll={selectAll}
  actions={[
    { id: 'compare', label: 'Compare', icon: <GitCompare className="size-3.5" />, href: compareUrl, disabled: selected.length < 2, title: 'Two to four runs can be compared' },
    { id: 'remove', label: 'Remove', icon: <Trash2 className="size-3.5" />, variant: 'danger', onClick: remove },
  ]} />
```

- An action that leads to another page has `href`: it is a link, the application's (`LinkProvider`) or `linkComponent`. A disabled action's `title` says why in a tooltip, on hover, focus or tap.
- The count and a `primary` action are ink (the accent's `brand` with one), `danger` is red; the bar floats, `glass-float` under glass. Too wide, it scrolls sideways inside itself.
- At the foot of the window or of the page (`fixed`, `sticky`), the toasts stand above it: the Undo of what was just removed never hides what can be done with the next.
- `DataTable` shows one under itself (its `selectionBasket`); use this one alone for a list of your own.
- The digits of its count roll as things are chosen; its bar stays where it is.

## Import

```tsx
import { SelectionBasket } from 'ioiti-ui'
```

## Props

### SelectionBasket

| Prop | Type | Default | What it does |
|---|---|---|---|
| `selectedCount` | `number` | required | Count of selected items |
| `totalCount` | `number` |  | Total count of all items (for select all calculation) |
| `mode` | `fixed` · `contained` · `inline` · `sticky` | `'fixed'` | Position mode: 'fixed' attaches to browser viewport, 'contained' / 'inline' stays within parent container. ioiti-ui: 'sticky' stays at the bottom of the screen while its list is on it, and rests under the list past it. |
| `actions` | `SelectionActionItem[]` |  | Custom actions list. ioiti-ui: by default, Export, Move to Folder, Share and Delete, in the provider's language. |
| `onClearSelection` | `() => void` |  | Callback to clear all selections |
| `onSelectAll` | `() => void` |  | Callback to select all items |
| `allSelected` | `boolean` |  | Whether every item that can be is selected (EasyUI compares the counts, wrong once a search hides some). |
| `noun` | `[string, string]` |  | What an item is, one and several ("file", "files"), in the application's language; without it, "item selected" and "items selected" in the provider's. |
| `linkComponent` | `ElementType` |  | What draws an action that has an `href`; the application's link (LinkProvider) by default. |
| `className` | `string` |  | Custom class name |

## Examples

Each is a file, written as an application would write it.

- **Under a list** (`../examples/tables/selection-basket/inline.tsx`): The count, select all, clear, and the actions, a disabled one saying why. It shows while something is selected; a data table shows one under itself.
- **Over its list** (`../examples/tables/selection-basket/contained.tsx`): mode="contained" floats at the foot of the box that holds the list (positioned), over its last rows: give the list room under them.
- **Its actions** (`../examples/tables/selection-basket/actions.tsx`): primary for what the selection is for, danger for what removes, default for the rest; an action that leads to another page is a link.
