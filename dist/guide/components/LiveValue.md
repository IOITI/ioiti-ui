# LiveValue

A figure that changes as it is watched (a price, a queue's length): each change shows in its tone a moment, then fades back; muted, and said stale, once what sends it stops.

**You provide** `value` (a number, `null` while there is none); `format`; `invert` where down is good (a delay, a cost); `stale` (by itself in a `QueryState` with `every`) with `staleLabel`; `flash={false}` to keep the tones off.

```tsx
<LiveValue value={price} format={(v) => v.toLocaleString('en-GB', { minimumFractionDigits: 2 })} stale={!connected} />
<LiveValue value={queue} invert />
```

- Up in `positive`, down in `negative`, for 0.6s, then a fade of 0.5s. A fade, not a movement, so it stays where motion is reduced.
- Stale, it is `text-muted`; a `Freshness` beside it says since when. Digits of one width (`tabular-nums`), so the figure does not jump.
- For a signed amount, use `SignedValue`; for a count whose digits move, `AnimatedNumber`.

## Import

```tsx
import { LiveValue } from 'ioiti-ui'
```

## Props

### LiveValue

| Prop | Type | Default | What it does |
|---|---|---|---|
| `value` | `number \| null` | required | The figure now; `null` (or `NaN`) while there is none. |
| `format` | `(value: number) => string` |  | Writes the figure: the provider's number by default, to two decimals unless it is whole ("18,120.50"). |
| `stale` | `boolean` |  | The figure is old: what sends it stopped. It is muted, and a screen reader hears that it is stale. By itself in a `QueryState` that says how often it asks (`every`). |
| `flash` | `boolean` | `true` | A change shows in its tone a moment: up in the gain colour, down in the loss colour. |
| `invert` | `boolean` | `false` | Where down is good (a delay, a cost): the tones swap. |
| `staleLabel` | `string` |  | The word a screen reader hears for a stale figure; the provider's language's by default ("stale"). |
| `className` | `string` |  |  |

## Examples

Each is a file, written as an application would write it.

- **A figure being watched** (`../examples/figures/live-value/watched.tsx`): Each change in its tone a moment, then back in a fade (which stays where motion is reduced); muted, and said stale, once what sends it stops.
- **Where down is good** (`../examples/figures/live-value/invert.tsx`): invert swaps the tones for a delay or a cost; flash={false} keeps them off for a figure that changes too often to be read.
- **Before the first figure** (`../examples/figures/live-value/waiting.tsx`): null while nothing has come: a dash, which the first figure replaces without a flash.
