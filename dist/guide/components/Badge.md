# Badge

A short state beside what it describes: soft, solid or outline, in a tone; a dot for what is live.

**You provide** one or two words as `children`; `tone` (a `StatusTone`: `neutral` · `info` · `success` · `warning` · `danger`), `variant` (`soft` · `solid` · `outline`), `dot`; `done` once what it says has ended well.

```tsx
<Badge tone="success">Paid</Badge>
```

- A tone means something; never colour a badge for decoration. The word carries the meaning, the colour repeats it.
- Set in `badge` (12px, medium), `radius-full`. A count in a dot or beside a menu's entry is `micro` (11px). For a health check's state, use `StatusBadge`.
- One badge for the state of one thing, given its next word and tone: it glides to its new width as its colours fade and its word rolls (in a table, its width is there at once). Not a badge per state, which would be cut from one to the next.
- `done` puts a check where the dot was, drawn as it comes true in front of the reader and simply there otherwise. For what is over (delivered, paid), never for what is merely going well.

## Import

```tsx
import { Badge } from 'ioiti-ui'
```

## Props

### Badge

| Prop | Type | Default | What it does |
|---|---|---|---|
| `variant` | `soft` · `solid` · `outline` | `"soft"` |  |
| `tone` | `neutral` · `info` · `success` · `warning` · `danger` | `"neutral"` |  |
| `dot` | `boolean` |  | Leading status dot. |
| `pulse` | `boolean` |  | Soft ping on the dot, use for live status only. |
| `done` | `boolean` | `false` | What it says has ended well: a check in the dot's place, drawn as it comes true in front of the reader, simply there otherwise. |
| `onRemove` | `() => void` |  | Shows an × button (chip). |
| `removeLabel` | `string` |  | The × button's name for a screen reader: "Remove Lyon", each chip's its own ("Remove" otherwise, in the provider's language). |
| `removeFocusable` | `boolean` | `true` | Whether the × button is a stop of the keyboard (a field of chips removes them with Backspace). |
| `children` | `ReactNode` |  |  |

And what a `<span>` takes.

## Examples

Each is a file, written as an application would write it.

- **Variants and tones** (`../examples/feedback/badge/variants.tsx`): Soft beside text, solid for what must stand out, outline for the quietest; a tone only where it means something.
- **A dot, a pulse** (`../examples/feedback/badge/dot.tsx`): A dot before the word for a state; a pulse on it for what is live, and only that.
- **A state that changes** (`../examples/feedback/badge/done.tsx`): A badge becomes its next state in its place: its width, its ground and its word together. Once it has ended well (done), a check is drawn where the dot was.
- **Removable chips** (`../examples/feedback/badge/removable.tsx`): Given onRemove, a badge is a chip with its ×, named for a screen reader after what it removes: the filters of a list.
- **In a table** (`../examples/feedback/badge/in-a-table.tsx`): The state of each row, in its own column: the word carries it, the colour repeats it.
