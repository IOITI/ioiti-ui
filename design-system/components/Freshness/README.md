# Freshness

Whether what a page shows is live: a dot that beats once for each answer of its server; grey, with the age of the figures, once two answers are missing; "Cut off" after six, a failure, no network or a stream closed.

**You provide** what it follows. A `query` the page asks again (TanStack Query's result as it is, or several as `queries`) with `every`, its own `refetchInterval` (`false` while it is not asked again). Or a stream's `connected` (`useEventStream`), with `at`, when its last event came, and `every` where it has a pace. In a `QueryState` with `every`, nothing: it reads it. A `label` where a page has more than one ("Positions"). `state` where the application knows it already.

```tsx
const EVERY = 5_000
const day = useQuery({ queryKey: ['day'], queryFn, refetchInterval: EVERY })

<PageHeader title="Today" actions={<Freshness query={day} every={EVERY} />} />
<QueryState query={day} every={EVERY}>{(figures) => <Tiles figures={figures} />}</QueryState>
```

- One for what a page follows, in its header or its section's, beside what it tells of. Never a dot that pulses by itself: it says the same of a server that stopped.
- The figures mute by themselves in a `QueryState` with `every` (`SignedValue`, `LiveValue`, `KpiTile`, `KpiStrip`, `StatCard`, `LiveLineChart`). For a stream, or a figure of the application's own: `useFreshness(…)?.stale`, which takes what this does, and nothing in such a `QueryState`.
- `at` is the moment an event arrived, not the one its server wrote on it: the two clocks differ.
- Time spent with the tab hidden is not counted: a page stops asking then. Back on it, or on a page left a while ago, the dot is grey and says how old the last answer is until the next one comes; its figures are muted only once that one is late.
- A screen reader hears that it is cut off, and that it is live again, once each; never each answer. Where motion is reduced the dot does not beat: its colour and its word say as much.
