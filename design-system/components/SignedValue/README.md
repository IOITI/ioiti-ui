# SignedValue

A change with its sign: `positive` for a gain, `negative` for a loss, the colour repeating the sign; muted and said "stale" once what sends it stops. `AnimatedNumber` moves a figure's digits.

**You provide** `value`, `kind` (`money` · `percent`), `currency`; `animate`; `stale` (by itself in a `QueryState` with `every`) and `staleLabel`.

```tsx
<TableCell numeric><SignedValue value={change} kind="percent" /></TableCell>
```

- A true minus (−), a plus on a gain. Zero has no sign and no colour.
- `animate`, for a value that changes in front of the reader: the digits that changed move, up as it rises, down as it falls. By itself as the value of a `KpiTile` or a `KpiStrip` whose figures move. Reduced motion shows plain text.
