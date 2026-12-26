# LiveLineChart

A value as it arrives, over the last minutes: the line scrolls, a frame only when it moves, and a pause, or the pointer over it, holds it still for reading.

**You provide** `source` (called once with `push(value, time?)`, it returns what stops the feed), `aria-label`, `formatValue`; `initial` (values already known, `intervalMs` apart and ending now) or `initialPoints` (`[{ t, v }]`), `intervalMs` (`1000` by default), `windowSeconds` (`60` by default), `height`, `formatChange` (the change over the window), `formatTick`, `domain`, `unit`, `color`, `showReadout`, `stale` (what sends its values stopped) and `animate` (its current value's digits move as they change, where its readings come further apart than 320 ms), both by themselves in a `QueryState` with `every`.

```tsx
const feed = (push: (value: number) => void) => {
  const socket = new WebSocket(url)
  socket.onmessage = (event) => push(Number(event.data))
  return () => socket.close()
}
<LiveLineChart aria-label="Response time" source={feed} windowSeconds={60} height={180}
  formatValue={(v) => `${v.toFixed(1)} ms`} formatChange={(c) => `${c > 0 ? '+' : c < 0 ? '−' : ''}${Math.abs(c).toFixed(1)} ms`} />
```

- The line is `chart-series` (the accent's with one) over a fading area of it; the zero line is `chart-axis` while zero is in view. The change over the window is in `positive` or `negative`, with its arrow.
- Live and Paused are a toggle button above it. Its dot, and the head of the line, beat once for each value that comes; once none does any more (`stale`), the button says Waiting and the figure is muted. It draws only while on screen and its tab is shown; where motion is reduced, it moves a step per reading.
- Values over hours or days, or several series: a `LineChart`.

## Import

```tsx
import { LiveLineChart } from 'ioiti-ui'
```

## Props

### LiveLineChart

| Prop | Type | Default | What it does |
|---|---|---|---|
| `source` | `(push: (value: number, time?: number) => void) => void \| (() => void)` |  | Your data feed. Called once; call `push(value)` whenever a new reading arrives and return a cleanup function (close the socket, clear the timer…). |
| `initial` | `number[]` |  | Values already known, oldest → newest, spaced `intervalMs` apart and ending now |
| `initialPoints` | `TimestampedPoint[]` |  | Values already known with their own times (ms), oldest → newest: what the tab kept of a feed. |
| `intervalMs` | `number` | `1000` | How often readings arrive, roughly. Also the small delay that makes motion silky (default 1000) |
| `windowSeconds` | `number` | `60` | Seconds visible on screen (default 60) |
| `height` | `number` | `220` |  |
| `color` | `string` | `"var(--chart-series)"` |  |
| `unit` | `string` | `""` |  |
| `formatValue` | `(n: number) => string` |  | A reading: as the interface's locale writes it by default, to a tenth at most ("1,234.5"). |
| `formatTick` | `(n: number) => string` |  | The y-axis labels (EasyUI's compact numbers, in the interface's locale by default: "1.2k"), short enough for the left margin. |
| `formatChange` | `(change: number) => string` |  | The change over the window as the readout says it (latest minus the value at the window's start), in the series' own units, as `formatValue` takes them: a difference, never a percentage. EasyUI gave a percentage of the first value ever pushed, which means nothing for a value that is itself a percentage. |
| `domain` | `[number, number]` |  |  |
| `showReadout` | `boolean` | `true` | Big current value + pause button above the chart (default true) |
| `animate` | `boolean` |  | The digits of its current value that changed move, as KpiTile's: for one whose readings come further apart than the digits move (320 ms), which are else shown at once. By itself in a `QueryState` that says how often it asks (`every`). |
| `stale` | `boolean` |  | Its latest value is old: what sends them stopped. It is muted, its change with it, a screen reader hears that it is stale, and the button beside it says that it waits, no longer that it is live. By itself in a `QueryState` that says how often it asks (`every`). |
| `aria-label` | `string` |  | Its name for a screen reader: "Live chart of the last 60 s, currently 42" by default, in its language. |
| `className` | `string` | `""` |  |

## Examples

Each is a file, written as an application would write it.

- **A value as it arrives** (`../examples/charts/live-line-chart/response-time.tsx`): A reading a second over the last minute: a frame only when the line moves, a pause (or the pointer over it) for reading it. Its readout says the latest value and the change over the window.
- **A unit and a fixed range** (`../examples/charts/live-line-chart/unit-and-domain.tsx`): A share from 0 to 100 keeps its axis (domain) however little it moves; the unit is said beside the figure.
- **Without its readout** (`../examples/charts/live-line-chart/no-readout.tsx`): Small, in a box that says the figure itself: showReadout={false} leaves the line alone.
