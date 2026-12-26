# QueryState

The states of data a page fetches: loading shows the shape of what comes (a skeleton as high as it will be), a failure says what went wrong, a failed refresh keeps what is on screen and says so above it, and an earlier answer is dimmed while the next comes.

**You provide** `query` (TanStack Query's `useQuery` as it is, or anything of its shape: `isPending`, `error`, `data`, `isPlaceholderData`, `refetch`) or several as `queries`; the content as `children`, a function handed the data; a `skeleton` shaped like the content; `empty` (with `isEmpty` where the data is not a list); `every`, how often the query is asked again (its `refetchInterval`), where it is. Without a query: `isPending`, `error` and `hasData` by hand.

```tsx
const orders = useQuery({ queryKey: ['orders', page], queryFn, placeholderData: keepPreviousData })
<QueryState query={orders} empty={<EmptyState title="No order yet" />}
  skeleton={<Skeleton className="h-64 w-full rounded-2xl" />}>
  {(rows) => <OrdersTable rows={rows} />}
</QueryState>
```

- Its children's function is handed the data, never undefined: no `{data && …}` inside. Where the page derives what it shows outside (a list filtered by what is hidden, used by its header too), give the `query` and ordinary children: its states and its dimming are the query's still. Several queries are handed as a tuple, in their order, each with its own type: `queries={[customer, orders]}` gives `([who, count]) => …`.
- It waits until each query has its data, and says the first failure of any. A failure has "Try again" where the query can be asked again (`refetch`); its words are the application's (IoitiProvider's `describeError`: a sentence for a refusal it knows), else the error's own.
- An earlier answer (`isPlaceholderData`, TanStack's `keepPreviousData`) is dimmed and said busy (`aria-busy`) while the next comes, and nothing in it is drawn again: a table keeps its page, a chart its zoom. No `opacity-60` by hand. In a `live` list, the rows that come then are no news: the reader asked for them.
- A query asked again and again: give its pace as `every`. The figures of a `KpiTile`, a `KpiStrip` and a `LiveLineChart` in it then move the digits that changed (their `animate`), but at the answer to another question. Once two answers are missing, the figures in it are muted and said stale by themselves (`SignedValue`, `LiveValue`, `KpiTile`, `KpiStrip`, `StatCard`, `LiveLineChart`; another reads `useFreshness()?.stale`), as they are after a failed refresh. A `Freshness` in the page's header says how old they are.
- It has no box that lays anything out: what it shows keeps its place among the page's (the page's column, a grid's cells). Given a query, its parts sit in one box of `display: contents`: a column spaced by a gap (`flex flex-col gap-6`, the shell's page) spaces them as its own; one spaced by its children's margins (`space-y-*`) does not reach them. There, give the box classes of its own, `className="flex flex-col gap-6"`, which the column's margin reaches, or space the column by a gap. That box cannot stand in a table's body: there, give the states by hand.
- What arrives where the skeleton was fades in; what is there from the start is shown as it is. An earlier answer dims in a fade, and so does it clear: a quick answer is no blink.
- What comes where a skeleton was, or where there was nothing, comes one block after the other; a `Panel` around it glides to its height, where the page below a bare one is placed at once.

## Import

```tsx
import { QueryState } from 'ioiti-ui'
```

## Props

### QueryState

| Prop | Type | Default | What it does |
|---|---|---|---|
| `query` | `QueryLike<T>` |  | The query whose content it shows, read by its shape: nothing yet, failed, refreshing (what is there dimmed while the next answer comes), and its data handed to `children` when they are a function. |
| `queries` | `QueriesOf<T>` |  | Several queries shown as one: waiting until each has its data, failed when any failed (the first failure said), dimmed while any is refreshing; their data handed to `children` as a tuple, in their order. |
| `every` | `number \| false` |  | How often the query is asked again, in milliseconds: its own `refetchInterval` (the longest, for several), `false` while it is not. Once two answers are missing, the figures it holds are muted and said stale by themselves (`SignedValue`, `LiveValue`, `KpiTile`, `KpiStrip`, `StatCard`, `LiveLineChart`, unless their own `stale` says otherwise), and a `Freshness` in it says how old they are. As answers come, the digits that changed move in the tiles, the strips and the headline of a `LiveLineChart` (their `animate`). |
| `isPending` | `boolean` | `false` | Nothing has arrived yet: the skeleton is shown. The state given by hand, where no `query` is. |
| `error` | `Error \| null` | `null` | Why the data could not be had. The state given by hand, where no `query` is. |
| `hasData` | `boolean` | `false` | There is data from an earlier fetch: keep showing it and report the failure above it. |
| `skeleton` | `ReactNode` |  | What stands in the content's place while nothing has arrived: a block of the page's width by default. |
| `empty` | `ReactNode` |  | What is shown instead of the content when the data holds nothing (an empty list): the page's words, an EmptyState. |
| `isEmpty` | `(data: T) => boolean` |  | Whether the data holds nothing, where it is not a list (`{ items: [] }`): `empty` is then shown. |
| `children` | `ReactNode \| ((data: T) => ReactNode)` | required | What it shows once the data is there. A function is handed the data, never undefined (a tuple for `queries`). |
| `className` | `string` |  | The classes of the box its parts are in: `contents` by default, which lays nothing out. In a column spaced by its children's margins (`space-y-*`), a box of its own, which the column's margin reaches: `flex flex-col gap-6`. Given with the states given by hand, it draws that box around them too. |

## Examples

Each is a file, written as an application would write it.

- **A query, in each of its states** (`../examples/states/query-state/states.tsx`): query: loading shows the shape of what comes, as high as it will be; a failure says what went wrong, with Try again where the query can ask again; a failed refresh keeps what is on screen and says so above it; an earlier answer is dimmed, and said busy, while the next comes. Its data is handed to children given as a function.
- **Loaded, with nothing** (`../examples/states/query-state/empty.tsx`): empty: what is shown when the data holds nothing, an EmptyState where the rows would be (isEmpty where the data is not a list).
- **Several queries as one** (`../examples/states/query-state/several.tsx`): queries: waiting until each has its data, failed when any failed; their data handed on as a tuple, in their order, each with its own type.
- **A query asked again and again** (`../examples/states/query-state/asked-again.tsx`): every, its refetchInterval (2 seconds here): once two answers are missing, the figures in it are muted and said stale by themselves, and a Freshness in it says how old they are. Stop the server to see it.
