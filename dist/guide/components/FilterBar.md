# FilterBar

The controls that govern what is under them, in one row that wraps: the tabs, the filters and the search of a list, then at its end a range of days or an export.

**You provide** the controls at its start as `children`; `end` (what is pushed to its end: a `DateRangeFilter`, an export, a line of how fresh the page is); `align` (`center` · `end`, for fields with a label above); `label` (what its controls are about, for a screen reader); `className`.

```tsx
<PageHeader title="Orders" />
<FilterBar end={<><DateRangeFilter value={range} onChange={setRange} /><ExportButton name="orders" rows={rows} columns={CSV} /></>}>
  <Tabs tabs={TABS} value={status} onChange={setStatus} renderContent={false} />
</FilterBar>
<QueryState query={orders}>{(rows) => <AdvancedDataTable data={rows} … />}</QueryState>
```

- Under the `PageHeader`, above what it governs; in a `Panel`, above its content. A page's own actions (create, export everything) stay in the header's `actions`.
- Its controls wrap at a gap of 12px, centred; with `align="end"`, their bottoms in a line, as fields with their label above them stand. The `end` goes under on a phone, at the start of its line.
- Named by `label`, it is a group a screen reader announces ("Narrow the list, group"). It is not a toolbar: Tab goes through its controls one by one, as anywhere.
- A filter that comes or goes makes room: the others glide to their places, on one line or several.

## Import

```tsx
import { FilterBar } from 'ioiti-ui'
```

## Props

### FilterBar

| Prop | Type | Default | What it does |
|---|---|---|---|
| `children` | `ReactNode` | required | The controls at its start: tabs, filters, a search, fields with their labels. |
| `end` | `ReactNode` |  | The controls at its end (a range of days, an export, a line of how fresh the page is): pushed apart, going under on a phone. |
| `align` | `center` · `end` | `'center'` | How the controls stand: centred (`center`, the default), or their bottoms in a line (`end`), for fields with a label above. |
| `label` | `string` |  | What its controls are about, for a screen reader ("Narrow the list"): it is then a group of that name. |
| `className` | `string` |  | Its own classes. |

## Examples

Each is a file, written as an application would write it.

- **Above a list** (`../examples/layout/filter-bar/above-a-list.tsx`): The tabs at its start; at its end (end), the range of days and the export, which go under on a phone. Under the PageHeader, above what they govern.
- **Fields with their labels** (`../examples/layout/filter-bar/fields.tsx`): align="end": the fields’ bottoms in a line, their labels above. label names them as a group for a screen reader.
