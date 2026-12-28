# CheckList

Checks and what each found: passed, failed and open told apart by an icon (`CheckIcon`) as well as by colour, and named for screen readers.

**You provide** `checks` (`[{ id, label, state, detail }]`, `state` being `pass` · `fail` · `open`), `label` (the list's name); `hrefOf` (a check to its address, or `null`) to make a check's name a link; `className` for its columns (`sm:grid-cols-3`). `CheckIcon` takes `state`, and `named={false}` when the words beside it already say the outcome.

```tsx
<CheckList label="Before releasing" className="sm:grid-cols-3"
  checks={[{ id: 'tests', label: 'Tests', state: 'pass', detail: '142 passed in 6 s.' },
           { id: 'review', label: 'Review', state: 'open', detail: 'Not asked yet.' }]} />
```

- Passed is `positive`, failed `negative`, open `muted-foreground`; each detail is one sentence in `muted-foreground`.
- A check that is still running is `open` until it has an outcome. The state of a service is a `StatusBadge`.
- A check that passes in front of the reader is drawn; one that had passed already is simply there.

## Import

```tsx
import { CheckList, CheckIcon } from 'ioiti-ui'
```

## Props

### CheckList

| Prop | Type | Default | What it does |
|---|---|---|---|
| `checks` | `readonly T[]` | required | The checks, in the order shown: each its label, its outcome and what it found. |
| `label` | `string` | required | The list's name for a screen reader: "Checks of the release". |
| `hrefOf` | `(check: T) => string \| null` |  | Where a check leads, to what says more of it; `null` where it leads nowhere. |
| `className` | `string` |  |  |

### CheckIcon

| Prop | Type | Default | What it does |
|---|---|---|---|
| `state` | `pass` · `fail` · `open` | required | The outcome it draws: passed, failed or open. |
| `named` | `boolean` | `true` | Named for a screen reader; not where what it stands beside says it already. |

## Examples

Each is a file, written as an application would write it.

- **Passed, failed, open** (`../examples/feedback/check-list/states.tsx`): Checks and what each found, told apart by an icon as well as by colour, and named for screen readers. Three across from a small screen.
- **Each leading to its page** (`../examples/feedback/check-list/links.tsx`): hrefOf gives a check its address: its name becomes a link to what says more of it.
- **CheckIcon on its own** (`../examples/feedback/check-list/check-icon.tsx`): Beside a figure, named; beside words that already say the outcome, named={false}.
