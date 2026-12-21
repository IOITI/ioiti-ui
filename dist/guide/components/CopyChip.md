# CopyChip

A value to read and copy, in a chip with its copy button: a reference, an identifier, an address. A long one is cut in its middle (its ends tell it apart) or at its end; the whole of it is in a hint and for a screen reader.

**You provide** `value` (what is shown and copied), `label` (what it is: "the request ID" makes "Copy the request ID"); `truncate` (`middle` · `end` · `false`) with `keep` (`{ start, end }`, 8 and 6 by default) for the middle; a width in `className` for `end`.

```tsx
<CopyChip value={request.id} label="the request ID" truncate="middle" />
```

- Set in `mono`, `text-xs`, on `surface` with a `border`, `radius-md`. The button says it copied for two seconds.
- For a copy button beside a value set in the text, use `CopyButton`.

## Import

```tsx
import { CopyChip } from 'ioiti-ui'
```

## Props

### CopyChip

| Prop | Type | Default | What it does |
|---|---|---|---|
| `value` | `string` | required | What is shown and copied: a reference, a key, an address. |
| `label` | `string` |  | What it is, for its button, in the provider's language: "the key" makes "Copy the key". |
| `truncate` | `'middle' \| 'end' \| false` | `false` | A long value cut short: in its `middle` (an identifier, whose ends tell it apart), at its `end`, or not at all. The whole of it is in a hint, and a screen reader hears it. |
| `keep` | `{ start: number; end: number }` | `{ start: 8, end: 6 }` | In the middle: the characters kept at its start and at its end. |
| `className` | `string` |  |  |

## Examples

Each is a file, written as an application would write it.

- **Short, or cut** (`../examples/code/copy-chip/values.tsx`): A value to read and copy, in a chip with its button. A long one is cut in its middle (its ends tell it apart) or at its end; the whole of it in a hint and for a screen reader.
- **In a list of details** (`../examples/code/copy-chip/in-details.tsx`): Beside the term it is the value of: how much of each end is kept is up to the page (keep).
