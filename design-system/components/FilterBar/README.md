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
