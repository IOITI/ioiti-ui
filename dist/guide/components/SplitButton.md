# SplitButton

One action, and its variants behind the chevron: each option acts or leads somewhere, can say what it does, and can be marked as removing.

**You provide** `label` and `onClick` for the main action, `icon`, `variant`, `size`; `options`: `[{ value, label, description?, href? | onSelect?, tone?: 'danger', disabled? }]`; `menuLabel`, the name of the chevron and its menu ("Other ways to run").

```tsx
<SplitButton label="Run again" icon={<Play />} size="sm" onClick={rerun}
  options={[{ value: 'edit', label: 'Edit and run', href: '/runs/42/edit' },
            { value: 'delete', label: 'Delete', tone: 'danger', onSelect: remove }]} />
```

- The main action is the one asked most; the rest are its variants, not unrelated actions (those are a `DropdownMenu`).

## Accessibility

Two buttons side by side: the main action (a link where it leads somewhere), and the chevron, named by `menuLabel`, or after the main action in the provider's language ("More Save options"), which says it opens a menu and whether it is open. The menu keeps the focus and says the option the arrows are on; one that cannot be chosen is said dimmed, and the arrows pass it by.

| Key | What it does |
|---|---|
| Enter, Space | On the main action: does it, or follows its link. On the chevron: opens the menu on its first option |
| ↓, ↑ | The next option, or the one before; past the last, the first again |
| Home, End | The first option, the last |
| Enter, Space | Does what the option does, or follows its link, and closes the menu |
| Escape, Tab | Close the menu, the focus back on the chevron |

## Import

```tsx
import { SplitButton } from 'ioiti-ui'
```

## Props

### SplitButton

| Prop | Type | Default | What it does |
|---|---|---|---|
| `label` | `string` | required | Label for the primary (left) action. |
| `onClick` | `() => void` |  | Called when the primary action is pressed. |
| `href` | `string` |  | Where the primary action leads: it is then a link. |
| `linkComponent` | `ElementType` |  | What draws the links; the application's (LinkProvider) by default. |
| `icon` | `ReactNode` |  | An icon before the primary label. |
| `menuLabel` | `string` |  | The name of the chevron and its menu; the provider's language's by default ("More Save options"). |
| `options` | `SplitButtonOption[]` | required | Dropdown options revealed by the chevron trigger. |
| `size` | `sm` · `md` · `lg` | `'md'` |  |
| `variant` | `primary` · `secondary` · `danger` · `info` | `'primary'` | `primary` matches the light accent CTA. `secondary` matches the raised control style. |
| `disabled` | `boolean` | `false` |  |
| `className` | `string` |  |  |

And what a `<button>` takes.

## Examples

Each is a file, written as an application would write it.

- **One action and its variants** (`../examples/actions/split-button/options.tsx`): Each option can lead somewhere (a link) or act, say what it does, and be marked as removing.
- **Variants and sizes** (`../examples/actions/split-button/variants.tsx`): primary for the page’s main action, secondary beside it; info and danger for a tone. A disabled option stays in the list.
