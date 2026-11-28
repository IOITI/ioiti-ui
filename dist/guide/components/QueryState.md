# QueryState

The three states of data a page fetches: loading shows the shape of what comes (a skeleton as high as it will be), a failure says what went wrong, a failed refresh keeps what is on screen and says so above it.

**You provide** `isPending`, `error`, `hasData`, a `skeleton` shaped like the content, and the content as `children`.

```tsx
<QueryState isPending={query.isPending} error={query.error} hasData={!!query.data}
  skeleton={<KpiGrid>{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-[7.5rem] rounded-2xl" />)}</KpiGrid>}>
  <KpiGrid>…</KpiGrid>
</QueryState>
```

## Import

```tsx
import { QueryState } from 'ioiti-ui'
```

## Props

### QueryState

| Prop | Type | Default | What it does |
|---|---|---|---|
| `isPending` | `boolean` | required |  |
| `error` | `Error \| null` | required |  |
| `hasData` | `boolean` | required | There is data from an earlier fetch: keep showing it and report the failure above it. |
| `skeleton` | `ReactNode` |  |  |
| `children` | `ReactNode` | required |  |

## Examples

Each is a file, written as an application would write it.

- **Loading, failed, refreshed** (`../examples/states/query-state/states.tsx`): Loading shows the shape of what comes, as high as it will be. A failure says what went wrong; a failed refresh keeps what is on screen and says so above it.
- **Loaded, with nothing** (`../examples/states/query-state/empty.tsx`): Data that came back empty is the page’s to say: an EmptyState where the rows would be.
