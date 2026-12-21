# EmptyText

One quiet line where a list or a panel has nothing to show, saying what would be there; `ErrorText` says what went wrong with an action, under its button.

**You provide** the words as `children`; `className` (`py-4` for a closer line). `ErrorText` takes the same, or the action's `error` as it is (a mutation's), or several.

```tsx
{orders.length === 0 && <EmptyText>No order yet today: they appear here as they are placed.</EmptyText>}
<Button pending={send.isPending} onClick={() => send.mutate()}>Send the invoice</Button>
<ErrorText error={send.error} />
```

- `EmptyText` is centred, `text-sm`, `muted-foreground`. A heading, a reason and a way to something make an `EmptyState`.
- `ErrorText` is `negative` and read out at once (`role="alert"`): what failed and why, in a sentence. Given `error`, it shows only while there is one, said as the application says it (IoitiProvider's `describeError`), else the error's own message; given several (`[save.error, remove.error]`), the first that is there. Its `children` are the page's own words for it, said instead of the error's: for one kind only, give them for that kind and nothing otherwise (`isConflict(save.error) ? 'Changed meanwhile: open it again.' : undefined`). It is a line of its own that may stand in a paragraph, under the sentence it follows; `className="inline"` keeps it in that sentence.
- A page that could not load says so with `QueryState`.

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
| `error` | `unknown` |  | Why the action failed: its error as it is (a mutation's `error`), or several (`[save.error, remove.error]`), the first that is there said as the application says it (IoitiProvider's `describeError`). Nothing is shown while there is none. |
| `children` | `ReactNode` |  | What went wrong, in the page's own words ("The run could not be stopped."): said instead of the error. |

## Examples

Each is a file, written as an application would write it.

- **A list with nothing** (`../examples/states/empty-text/in-a-list.tsx`): One quiet line, which says what would be there and when it comes.
- **In a table** (`../examples/states/empty-text/in-a-table.tsx`): Across the columns of a table that has no row: for a heading and a way to something, an EmptyState.
- **What went wrong** (`../examples/states/empty-text/error-text.tsx`): ErrorText, under the button whose action failed: read out at once, in the negative colour.
