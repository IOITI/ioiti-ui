# EmptyText

One quiet line where a list or a panel has nothing to show, saying what would be there; `ErrorText` says what went wrong with an action, under its button.

**You provide** the words as `children`; `className` (`py-4` for a closer line). `ErrorText` takes the same.

```tsx
{orders.length === 0 && <EmptyText>No order yet today: they appear here as they are placed.</EmptyText>}
<Button onClick={send}>Send the invoice</Button>
{error && <ErrorText>Could not send the invoice: the mail server does not answer.</ErrorText>}
```

- `EmptyText` is centred, `text-sm`, `muted-foreground`. A heading, a reason and a way to something make an `EmptyState`.
- `ErrorText` is `negative` and read out at once (`role="alert"`): what failed and why, in a sentence. A page that could not load says so with `QueryState`.

## Import

```tsx
import { EmptyText, ErrorText } from 'ioiti-ui'
```

## Props

### EmptyText

| Prop | Type | Default | What it does |
|---|---|---|---|
| `className` | `string` |  |  |
| `children` | `ReactNode` | required | What it says: "No run yet." |

### ErrorText

| Prop | Type | Default | What it does |
|---|---|---|---|
| `className` | `string` |  |  |
| `children` | `ReactNode` | required | What went wrong: "The run could not be stopped." |

## Examples

Each is a file, written as an application would write it.

- **A list with nothing** (`../examples/states/empty-text/in-a-list.tsx`): One quiet line, which says what would be there and when it comes.
- **In a table** (`../examples/states/empty-text/in-a-table.tsx`): Across the columns of a table that has no row: for a heading and a way to something, an EmptyState.
- **What went wrong** (`../examples/states/empty-text/error-text.tsx`): ErrorText, under the button whose action failed: read out at once, in the negative colour.
