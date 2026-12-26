# CopyButton

Copies a value and says it did: a check, drawn, for two seconds, its hint saying what came of it, and the words for a screen reader; the focus stays on it.

**You provide** `value` (the text copied), `label` ("Copy the tracking number"); `size`; `showLabel` to show the words beside the icon.

```tsx
<CopyButton value={order.trackingNumber} label="Copy the tracking number" />
```

- Put it right after what it copies. For a value that is itself the button, use `CopyChip`.
- Its width glides to the words that say it is copied, and its icon comes back in a fade.

## Import

```tsx
import { CopyButton } from 'ioiti-ui'
```

## Props

### CopyButton

| Prop | Type | Default | What it does |
|---|---|---|---|
| `value` | `string \| (() => string)` | required | What is copied, or a function giving it when the button is pressed. |
| `label` | `string` |  | What it copies, in words: "Copy the key"; the provider's language's "Copy" by default. |
| `showLabel` | `boolean` | `false` | The label written beside the icon, not only in its hint. |
| `size` | `sm` · `md` | `'md'` |  |
| `onCopy` | `(copied: boolean) => void` |  | Told whether the copy was made. |
| `className` | `string` |  |  |

## Examples

Each is a file, written as an application would write it.

- **Its sizes, with or without words** (`../examples/actions/copy-button/sizes.tsx`): Copies a value and says it did: a check for two seconds, its hint saying what came of it, and the words for a screen reader. The focus stays on it.
- **In a row of details** (`../examples/actions/copy-button/in-a-row.tsx`): Beside the value it copies, at the size of the line.
