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

## Import

```tsx
import { Freshness } from 'ioiti-ui'
```

## Props

### Freshness

| Prop | Type | Default | What it does |
|---|---|---|---|
| `label` | `string` |  | What it tells of, where a page has more than one: heard before its state ("Positions: cut off"). |
| `className` | `string` |  | The classes of the line its dot and its words are on. |
| `query` | `QueryLike` |  | The query it asks again, read by its shape: TanStack Query's result as it is (its `dataUpdatedAt`). |
| `queries` | `readonly QueryLike[]` |  | Several, followed as one: as fresh as the oldest of their answers, failed when any failed or waits for the network. |
| `every` | `number \| false` |  | How often an answer is expected, in milliseconds: the query's own `refetchInterval` (the longest, for several), or the pace of a stream that has one. `false` while nothing is asked again: nothing is said then. |
| `at` | `Date \| number \| string \| null` |  | When the last answer came, where there is no query: the moment it arrived here, not the one its server wrote on it. |
| `connected` | `boolean` |  | Whether a stream is open (`useEventStream`'s `connected`): one that closes is cut off, one that opens has answered. |
| `state` | `waiting` · `live` · `late` · `cut` |  | The state itself, where the application knows it (its server tells it of its own source): nothing is counted then. |

## Examples

Each is a file, written as an application would write it.

- **What it says** (`../examples/states/freshness/states.tsx`): Live, then how old the figures are once two answers are missing, then cut off after six, a failure or a stream closed. Nothing is claimed before the first answer.
- **A page that polls** (`../examples/states/freshness/polled.tsx`): query and every, its refetchInterval (2 seconds here). Its dot beats once for each answer. Stop the server: after 4 seconds the figures are muted and their age said, after 12 they are cut off, which a screen reader hears.
- **A stream** (`../examples/states/freshness/stream.tsx`): connected and at, the moment its last event came; every where it has a pace, here a price a second. It is cut off as it closes. useFreshness gives the same to a figure of the page’s own.
