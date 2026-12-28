# SignedValue

A change with its sign: `positive` for a gain, `negative` for a loss, the colour repeating the sign; muted and said "stale" once what sends it stops. `AnimatedNumber` moves a figure's digits.

**You provide** `value`, `kind` (`money` · `percent`), `currency`; `animate`; `stale` (by itself in a `QueryState` with `every`) and `staleLabel`.

```tsx
<TableCell numeric><SignedValue value={change} kind="percent" /></TableCell>
```

- A true minus (−), a plus on a gain. Zero has no sign and no colour.
- `animate`, for a value that changes in front of the reader: the digits that changed move, up as it rises, down as it falls. By itself as the value of a `KpiTile` or a `KpiStrip` whose figures move. Reduced motion shows plain text.

## Import

```tsx
import { SignedValue } from 'ioiti-ui'
```

## Props

### SignedValue

| Prop | Type | Default | What it does |
|---|---|---|---|
| `value` | `number \| null \| undefined` | required |  |
| `kind` | `money` · `percent` | required |  |
| `currency` | `string \| null` |  | For money: the currency's code (EUR by default). |
| `className` | `string` |  |  |
| `animate` | `boolean` |  | The digits that changed move, up as the value rises and down as it falls: for a figure that changes in front of the user. By itself as the value of a `KpiTile` or of a `KpiStrip` whose own do. |
| `stale` | `boolean` |  | The figure is old: what sends it stopped (a live result no longer published). It is muted, as `LiveValue` mutes one, its sign telling a gain from a loss still, and a screen reader hears that it is stale. By itself in a `QueryState` that says how often it asks (`every`). |
| `staleLabel` | `string` |  | The word a screen reader hears for a stale figure; the provider's language's by default ("stale"). |

## Examples

Each is a file, written as an application would write it.

- **Money and percentages** (`../examples/figures/signed-value/formats.tsx`): A true minus, a plus on a gain, the colour repeating the sign; zero has neither. Money in euros by default, or the currency given.
- **In a table** (`../examples/figures/signed-value/in-a-table.tsx`): In a numeric cell, its digits of one width lining up with the column’s.
- **Moving, then stale** (`../examples/figures/signed-value/rolling.tsx`): animate moves the digits that changed, up as it rises and down as it falls; stale mutes it, its sign still there, and a screen reader hears that it is old.
