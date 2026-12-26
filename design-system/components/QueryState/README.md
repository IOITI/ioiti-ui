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
