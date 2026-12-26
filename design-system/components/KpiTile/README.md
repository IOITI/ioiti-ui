# KpiTile

The figures a page is about, in a `KpiGrid` (four across from 1280px, or the `columns` asked; two on a phone): a lead tile two columns wide, each change in the tone of what it means, a tile that needs attention tinted and saying why.

**You provide** for `KpiTile`: `label`, `value` (already formatted), `hint` (what it is out of, or since when), a `Sparkline` or a `Meter` as children; `change` (a percentage: `2.5` is "+2.5%"), `goodWhen` (`up` · `down`: down for a cost, a latency), `changeFormat` for another unit; `lead`; `tone` (`warning` · `danger`) always with its `toneLabel`; `stale` once what sends it stops, and `animate` for digits that move as they change (both by themselves in a `QueryState` with `every`). For `KpiGrid`: `columns`, `period` (what the changes are compared with).

```tsx
<KpiGrid period="Compared with yesterday">
  <KpiTile lead label="Revenue" value={formatMoney(12400)} change={8.4}><Sparkline values={day} /></KpiTile>
  <KpiTile label="Median delivery" value="2.4 days" change={-6.1} goodWhen="down" />
  <KpiTile label="Disk" value="91%" tone="warning" toneLabel="Near the limit"><Meter ratio={0.91} tone="warning" label="Disk used" /></KpiTile>
</KpiGrid>
```

- The label in `small`, the figure in `figure` with proportional digits. Tiles come first on a dashboard, under the `PageHeader`.
- A change is signed, an arrow its way, in `positive` or `negative` by its meaning; a screen reader hears "up 8.4%". Say the period once, with `period`, not in every tile.
- Where its data is asked again and again, the digits that changed move, up as the figure rises and down as it falls, its change's with them; `animate={false}` for a figure drawn at once. The answer to another question (other days) is drawn at once by itself.
- Once back, after a minute or more with its tab hidden, each figure says at the first answer by how much it changed since you left ("+€310.20 since 14:02"; in points for a percentage), in place of the line under it: for eight seconds, longer while pointed at, in the tone of its change where it has one. Never at an ordinary refresh, nor where it could be false (another unit, a text that is no figure). A line that holds a link or a button keeps its place.
- Stale, its figure and its change are `text-muted`, and a screen reader hears it.
- A lead tile takes two columns, its chart beside the figure from 640px; on a phone it is a whole row.
- A tone is a 5% tint of its colour (`warning`; `negative` for `danger`) and its word with a dot: never the colour alone.
- A ratio against a limit (a disk, a quota) is a `Meter` in the tile.
- Under glass a tile is `glass-tile` with a lit edge: frosted, blurred 24px; in light, lit from above with a glow of the accent from a corner that changes from tile to tile.
- A tone that changes fades to the next, the tile's ground and edge with it.
