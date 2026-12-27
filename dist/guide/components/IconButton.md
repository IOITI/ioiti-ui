# IconButton

An icon alone, named in words for screen readers, quiet until hovered: the top bar's buttons, a row's actions.

**You provide** `label` (the name a screen reader says, and the hint), `icon` (a lucide icon element), `onClick`; `hint` for a longer explanation than the label; `disabled`; `shortcut`, a key that presses it (`left`, `r`), as a `Button`'s.

```tsx
<IconButton label="Archive" icon={<Archive />} hint="Archive the project (it stays readable)" />
```

- Every icon button has a `label`: an icon is never its only name.
- Use it where space is short and the icon is well known; otherwise a `Button` with words.

## Import

```tsx
import { IconButton } from 'ioiti-ui'
```

## Props

### IconButton

| Prop | Type | Default | What it does |
|---|---|---|---|
| `label` | `string` | required | What it does, in words: an icon alone says nothing to a screen reader. |
| `icon` | `ReactNode` | required | An icon of lucide-react, as an element: `<Search />`. |
| `hint` | `ReactNode` |  | Shown on hover, keyboard focus and a tap (a Hint, under it). On a disabled button, why it is disabled: the hint is then carried by a wrapper the keyboard and the pointer still reach. |
| `shortcut` | `string` |  | A key that presses it, as a `Button`'s: `r`, `left`, `mod+enter`. Heard while it can be pressed, said with its name, listed by `ShortcutsDialog`, shown at its corner while Alt is held. |

And what a `<button>` takes.

## Examples

Each is a file, written as an application would write it.

- **A toolbar** (`../examples/actions/icon-button/toolbar.tsx`): An icon alone, named in words for screen readers, quiet until hovered: the top bar’s. Its Hint says more than its name where it needs to.
- **Disabled** (`../examples/actions/icon-button/disabled.tsx`): A disabled one still says what it would do, on hover and on keyboard focus.
