# DropdownMenu

The actions on a thing, behind a button (`DropdownMenu`) or at the pointer (`ContextMenu`): each acts, leads somewhere or is ticked, with more in a sub-menu.

**You provide** `label`, `trigger` (or the area as children for `ContextMenu`), `items`: actions `{ label, icon?, shortcut?, onSelect, tone?: 'danger' }`, links `{ type: 'link', label, href }`, `{ type: 'submenu', label, items }`, `{ type: 'checkbox', label, checked, onCheckedChange }`, `{ type: 'radio', label, value, onValueChange, options }`, `{ type: 'separator' }`; `open` / `defaultOpen` with `onOpenChange`, where the page holds it.

```tsx
<DropdownMenu label="Actions on order IT-1042" trigger={<IconButton label="More actions" icon={<Ellipsis />} />}
  items={[{ label: 'Edit', icon: <Pencil />, shortcut: 'e', onSelect: edit },
          { type: 'separator' }, { label: 'Delete', icon: <Trash2 />, tone: 'danger', onSelect: remove }]} />
```

- What removes goes last, after a separator, in `tone: 'danger'`.

## Accessibility

Its button says it opens a menu, and whether it is open; the menu is named by its `label`. Each row is said as what it is: an item, a box ticked or not, a choice of a group (named by its label) checked or not, an item with a sub-menu; a link to the page shown is said current. A disabled row is said so, and the arrows pass it by. The pointer gives the focus to the row it moves on: one row is marked, and the arrows go on from it. `ContextMenu`'s menu is the same, opened where the pointer or the focus is.

| Key | What it does |
|---|---|
| Enter, Space, ↓ | On its button: opens the menu, the focus on its first row |
| ↑ | On its button: opens the menu on its last row |
| Shift+F10, the menu key | In `ContextMenu`'s area: opens its menu at what has the focus |
| ↓, ↑ | The next row, or the one before; past the last, the first again |
| Home, End | The first row, the last |
| A letter | The next row whose words start with it, or with the letters typed together |
| Enter, Space | Does what the row does, or follows its link, and closes the menu; a box is ticked or unticked, the menu staying open |
| → | Opens the row's sub-menu, in the menu's place |
| ← | Back from a sub-menu, to the row that opened it |
| Escape, Tab | Close the menu, the focus back on its button (on what had it, for `ContextMenu`) |

## Import

```tsx
import { DropdownMenu, ContextMenu } from 'ioiti-ui'
```

## Props

### DropdownMenu

| Prop | Type | Default | What it does |
|---|---|---|---|
| `trigger` | `ReactElement<TriggerProps>` | required | What opens it: a button that takes a ref (`Button`, `IconButton`), given the menu's props. |
| `items` | `DropdownMenuItem[]` | required |  |
| `label` | `string` | required | The menu's name for a screen reader: "Actions on the order". |
| `open` | `boolean` |  | Open, held by the page (told of each change by `onOpenChange`). |
| `defaultOpen` | `boolean` | `false` | Open at first, the menu holding it then; closed by default. |
| `onOpenChange` | `(open: boolean) => void` |  | Told of every change, whoever holds it. |
| `side` | `top` · `bottom` · `left` · `right` | `'bottom'` |  |
| `align` | `start` · `center` · `end` | `'start'` |  |

### ContextMenu

| Prop | Type | Default | What it does |
|---|---|---|---|
| `items` | `DropdownMenuItem[]` | required |  |
| `label` | `string` | required | The menu's name for a screen reader. |
| `children` | `ReactNode` | required | What it is the menu of: a right click, a long press, Shift+F10 or the menu key on it opens the menu. |
| `disabled` | `boolean` | `false` |  |
| `className` | `string` |  |  |

## Examples

Each is a file, written as an application would write it.

- **Actions on a thing** (`../examples/overlays/dropdown-menu/actions.tsx`): Each acts, leads somewhere or is ticked; more in a sub-menu, which takes the menu’s place. The arrows move, a letter jumps, Escape closes; what removes comes last.
- **Groups and descriptions** (`../examples/overlays/dropdown-menu/groups.tsx`): Under their headings, a second line where an item needs one; what cannot be done now stays in the list, disabled.
- **Boxes and a choice** (`../examples/overlays/dropdown-menu/ticked.tsx`): A box ticked keeps the menu open, a choice of one closes it: the settings of a table.
- **At the pointer** (`../examples/overlays/dropdown-menu/context-menu.tsx`): ContextMenu: a right click, a long press, Shift+F10 or the menu key on what it is the menu of.
