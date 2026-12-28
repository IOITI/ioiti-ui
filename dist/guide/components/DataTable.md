# DataTable

Records to search, sort, filter and open, a page at a time: whole as `AdvancedDataTable`, or composed from its parts (`DataTableToolbar`, `DataTableFilters`, `DataTableContent`, `DataTablePagination`) for a page that puts its toolbar or its paging elsewhere.

**You provide** `data`, `columns` (`ColumnDef`: `id`, `header`, `accessorKey` or `accessorFn`, `cell`, `sortable`, `filterable` with `filterOptions`, `filterDisplay` `auto` · `list` · `toggle`, `align`, `defaultHidden`), `getRowId`; `defaultPageSize`; `title` and `searchPlaceholder` (on `AdvancedDataTable` or `DataTableToolbar`); `renderSubComponent` with `rowLabel` for a row that opens; `selectable` (on by default) and `selectionBasket` (`{ noun, actions }`); `state` / `onStateChange` to keep the search, filters, sort, page and `pageSize` in the address; `loading`, `refreshing`, `error`, `emptyTitle`, `emptyDescription`; `total` where `data` holds only some of the rows (with `totalNote`, `onLoadMore`, `loadingMore`); `paging="server"` with `total` and `filterCounts` where the server gives each page; `live` where its rows come and go by themselves.

```tsx
<AdvancedDataTable title="Orders" data={orders} columns={COLUMNS} getRowId={(o) => o.id} defaultPageSize={5}
  searchPlaceholder="Find an order or a customer" rowLabel={(o) => `order ${o.id}`}
  selectionBasket={{ noun: ['order', 'orders'], actions: [{ id: 'compare', label: 'Compare', href: '/compare' }] }} />

<DataTable data={orders} columns={COLUMNS} getRowId={(o) => o.id} selectable={false}>
  <DataTableToolbar title="Orders" />
  <DataTableFilters />
  <DataTableContent />
  <DataTablePagination />
</DataTable>
```

- The filters are one group of buttons: a list to tick for a column (each option with the rows it would leave, a search past seven), two options an on/off pair. Give the pair labels that say themselves ("Online", "In shop").
- It pages, sorts and filters the rows it is given. Given only some of those there are (the newest 2,000), it takes their `total` and says so under its rows, with the page's own words (`totalNote`: how to see the others) and the way to more (`onLoadMore`); what it searches and sorts is what it holds.
- Where the server pages (`paging="server"`), `data` is one page as it came, and the table shows it as it is: the page fetches by the `state` it holds (`search`, `filters`, `sort`, `page`, `pageSize`) and gives the `total` they leave. A column is `sortable` where the server sorts by it. While the next page comes, `refreshing` keeps the rows there, dimmed; `loading` is for no rows yet.
- A page that polls its server makes the table `live`, its rows known by `getRowId`: one the server brings is marked for a moment, the others glide, one that is gone fades first. What the reader does (a search, a filter, a sort, another page, more of the rows) is made at once, unmarked, and so is a row that comes from the next page to fill the end of this one. So are the rows of another question the page asks (other days, another account): the `QueryState` around the table knows them from news.
- `removal`, from `useRemoval`: a row removed fades and the others close up, undone it is back in its place, marked; any other change stays at once.
- `rowMoment`, in a `ChartGroup`: when each row is of (`(order) => order.placedAt`), read with the charts there and lit while they are read at its moment, as a card too.
- Below 640px its rows become cards; above, columns wider than its room scroll sideways, fading on the side where there are more. A selection shows the basket of what can be done with it, under the table.
- Drawn as a panel: `surface` at half its strength, `border` at 70%, `radius-2xl`; `glass-card` under glass. A short list with no search or pages is a plain `Table`.
- Its skeleton, its rows, the words for none and for a failure stand in one frame, which glides from the height of one to the next.

## Accessibility

A table whose sortable columns say how they sort, their headings buttons. Its search is named ("Search the table"), its placeholder no name, and so is the × that empties it ("Clear the search"), a target of 24px. Each row's box and its arrow are named after it with `rowLabel` ("Select order IT-1042", "Open order IT-1042"), the box of the page's rows said mixed while some are ticked. The filters are a group: a list's button says how many options it has, or how many are ticked; an on/off pair's buttons say the column they filter, and whether they are pressed. A list's keys are its own, in a dialog or a sheet too: neither its Tab nor its Escape reaches them. While it loads, it says so ("Loading the records"); rows that stay while others come are said busy. Its pages are buttons named by where they lead ("First page"), and a select of how many rows a page holds.

| Key | What it does |
|---|---|
| Enter, Space | On the search's ×: empties it, the focus back in the search |
| Enter, Space | On a column's heading: sorts by it, up, then down, then not |
| Space | On a box: ticks the row, or every row of the page |
| Enter, Space | On a row's arrow: opens it, or closes it |
| Enter, Space | On a filter's button: opens its list, the focus in its search (on its first option, without one) |
| Space | In a filter's list: ticks the option, or unticks it |
| Enter, Space | On Columns shown: opens the list of columns, each a box |
| Enter, Space | On Load more: asks for more of the rows, the button busy while they come |
| Tab, Shift+Tab | Through a list; past its ends, closes it, the focus back on its button |
| Escape | Closes a list, the focus back on its button |

## Import

```tsx
import { DataTable, AdvancedDataTable, DataTableToolbar, DataTableFilters, DataTableContent, DataTablePagination } from 'ioiti-ui'
```

## Props

### DataTable

| Prop | Type | Default | What it does |
|---|---|---|---|
| `data` | `T[]` | required |  |
| `columns` | `ColumnDef<T>[]` | required |  |
| `getRowId` | `(row: T, index: number) => string` | `(row: any, i) => row.id \|\| `row-${i}`` |  |
| `defaultPageSize` | `number` | `10` |  |
| `defaultViewMode` | `auto` · `table` · `cards` | `'auto'` |  |
| `accentColor` | `string` |  |  |
| `selectable` | `boolean` | `true` | Row checkboxes for bulk actions (default true). |
| `selectedRowIds` | `ReadonlySet<string>` |  | A selection the page holds, told of each change; without it the table keeps its own. |
| `onSelectionChange` | `(ids: Set<string>) => void` |  |  |
| `isRowSelectable` | `(row: T) => boolean` | `() => true` | The rows that can be selected; the others have no box, and "select all" leaves them out. |
| `selectionBasket` | `DataTableSelectionBasket` |  | The bulk actions, in EasyUI's selection basket under the table once a row is selected. |
| `renderSubComponent` | `(row: T) => ReactNode` |  |  |
| `initialSearch` | `string` | `''` | What the search holds when the table appears (a link to one row). |
| `initialExpandedRowIds` | `string[]` |  | The rows shown opened when the table appears. |
| `initialFilters` | `Record<string, string[]>` |  | The filters chosen when the table appears (a link to some of the rows), by column id. |
| `state` | `DataTableState` |  | The search, the filters, the sort and the page as the page holds them (in its address, for a link or a reload to show the same rows), told of each change by `onStateChange`; without it the table keeps its own. |
| `onStateChange` | `(state: DataTableState) => void` |  | Told of each change of the search, the filters, the sort or the page. |
| `expandOnRowClick` | `boolean` | `false` | A click anywhere on a row opens it, not only its arrow. |
| `singleExpand` | `boolean` | `false` | One row open at a time: opening another closes it. |
| `rowLabel` | `(row: T) => string` |  | What names a row, for its expand button ("Open …"). |
| `rowMoment` | `(row: T) => RowMoment \| null \| undefined` |  | When a row is of, for the charts of the `ChartGroup` around the table: pointing at the row, or the focus in it, reads that moment in them, and a chart read there lights its rows. A moment, or `{ from, to }`, how long it lasted (`to: null`, it still does). |
| `loading` | `boolean` |  | The records are on their way: rows to come in their place, said, and nothing counted yet. |
| `refreshing` | `boolean` |  | Other rows are on their way while those there stay, dimmed and said busy (another page asked of the server, a refresh): `loading` is for no rows yet. |
| `live` | `boolean` | `false` | Its rows come and go by themselves, as the page polls its server: one that comes is marked for a moment, the others glide to their new place, one that leaves fades first. What the reader chooses (the search, a filter, the sort, a page) is made at once, the server's answer to it too; so are the rows of another question (other days), known by the `QueryState` around it. Its rows need an id of their own: theirs, or `getRowId`'s. |
| `removal` | `RemovalState` |  | What `useRemoval` gives: a row removed fades and the others close up, one that Undo brings back is marked in its place. Any other change of the rows is made at once, unless they are `live`. |
| `error` | `string \| null` |  |  |
| `paging` | `client` · `server` | `'client'` | Who pages, sorts and filters. `client`, the default: the table, over `data`. `server`: `data` is one page as the server gave it, shown as it is; the page fetches by `state` (its search, filters, sort, page and `pageSize`), told of each change by `onStateChange`, and `total` says how many rows the search and the filters leave. |
| `total` | `number` |  | How many rows there are. Where the table pages (`client`) and `data` holds only some of them (the newest 2,000), it says so under its rows; where the server pages, it is what the pages and the count are made of. |
| `totalNote` | `ReactNode` |  | The page's own words after "2,000 of 5,431 are loaded": how to see the others (a shorter period). |
| `onLoadMore` | `() => void` |  | Asks for more of the rows `total` counts, where `data` holds only some: a button beside those words. |
| `loadingMore` | `boolean` | `false` | More rows are on their way, asked by `onLoadMore`: its button pending. |
| `filterCounts` | `Record<string, Record<string, number>>` |  | The rows each option of a column's filter would leave, by column id then option, as the server counts them (`paging="server"`); without it a list shows its options without a count. |
| `className` | `string` |  |  |
| `children` | `ReactNode` |  |  |

### AdvancedDataTable

| Prop | Type | Default | What it does |
|---|---|---|---|
| `title` | `string` |  |  |
| `searchPlaceholder` | `string` |  |  |
| `emptyTitle` | `string` |  | What to say when there is no row at all (as opposed to none matching a search). |
| `emptyDescription` | `string` |  |  |
| `onBulkDelete` | `(selectedIds: string[]) => void` |  |  |
| `onBulkExport` | `(selectedIds: string[]) => void` |  |  |
| `data` | `T[]` | required |  |
| `columns` | `ColumnDef<T>[]` | required |  |
| `getRowId` | `(row: T, index: number) => string` |  |  |
| `defaultPageSize` | `number` |  |  |
| `defaultViewMode` | `auto` · `table` · `cards` |  |  |
| `accentColor` | `string` |  |  |
| `selectable` | `boolean` |  | Row checkboxes for bulk actions (default true). |
| `selectedRowIds` | `ReadonlySet<string>` |  | A selection the page holds, told of each change; without it the table keeps its own. |
| `onSelectionChange` | `(ids: Set<string>) => void` |  |  |
| `isRowSelectable` | `(row: T) => boolean` |  | The rows that can be selected; the others have no box, and "select all" leaves them out. |
| `selectionBasket` | `DataTableSelectionBasket` |  | The bulk actions, in EasyUI's selection basket under the table once a row is selected. |
| `renderSubComponent` | `(row: T) => ReactNode` |  |  |
| `initialSearch` | `string` |  | What the search holds when the table appears (a link to one row). |
| `initialExpandedRowIds` | `string[]` |  | The rows shown opened when the table appears. |
| `initialFilters` | `Record<string, string[]>` |  | The filters chosen when the table appears (a link to some of the rows), by column id. |
| `state` | `DataTableState` |  | The search, the filters, the sort and the page as the page holds them (in its address, for a link or a reload to show the same rows), told of each change by `onStateChange`; without it the table keeps its own. |
| `onStateChange` | `(state: DataTableState) => void` |  | Told of each change of the search, the filters, the sort or the page. |
| `expandOnRowClick` | `boolean` |  | A click anywhere on a row opens it, not only its arrow. |
| `singleExpand` | `boolean` |  | One row open at a time: opening another closes it. |
| `rowLabel` | `(row: T) => string` |  | What names a row, for its expand button ("Open …"). |
| `rowMoment` | `(row: T) => RowMoment \| null \| undefined` |  | When a row is of, for the charts of the `ChartGroup` around the table: pointing at the row, or the focus in it, reads that moment in them, and a chart read there lights its rows. A moment, or `{ from, to }`, how long it lasted (`to: null`, it still does). |
| `loading` | `boolean` |  | The records are on their way: rows to come in their place, said, and nothing counted yet. |
| `refreshing` | `boolean` |  | Other rows are on their way while those there stay, dimmed and said busy (another page asked of the server, a refresh): `loading` is for no rows yet. |
| `live` | `boolean` |  | Its rows come and go by themselves, as the page polls its server: one that comes is marked for a moment, the others glide to their new place, one that leaves fades first. What the reader chooses (the search, a filter, the sort, a page) is made at once, the server's answer to it too; so are the rows of another question (other days), known by the `QueryState` around it. Its rows need an id of their own: theirs, or `getRowId`'s. |
| `removal` | `RemovalState` |  | What `useRemoval` gives: a row removed fades and the others close up, one that Undo brings back is marked in its place. Any other change of the rows is made at once, unless they are `live`. |
| `error` | `string \| null` |  |  |
| `paging` | `client` · `server` |  | Who pages, sorts and filters. `client`, the default: the table, over `data`. `server`: `data` is one page as the server gave it, shown as it is; the page fetches by `state` (its search, filters, sort, page and `pageSize`), told of each change by `onStateChange`, and `total` says how many rows the search and the filters leave. |
| `total` | `number` |  | How many rows there are. Where the table pages (`client`) and `data` holds only some of them (the newest 2,000), it says so under its rows; where the server pages, it is what the pages and the count are made of. |
| `totalNote` | `ReactNode` |  | The page's own words after "2,000 of 5,431 are loaded": how to see the others (a shorter period). |
| `onLoadMore` | `() => void` |  | Asks for more of the rows `total` counts, where `data` holds only some: a button beside those words. |
| `loadingMore` | `boolean` |  | More rows are on their way, asked by `onLoadMore`: its button pending. |
| `filterCounts` | `Record<string, Record<string, number>>` |  | The rows each option of a column's filter would leave, by column id then option, as the server counts them (`paging="server"`); without it a list shows its options without a count. |
| `className` | `string` |  |  |
| `children` | `ReactNode` |  |  |

### DataTableToolbar

| Prop | Type | Default | What it does |
|---|---|---|---|
| `title` | `string` |  |  |
| `searchPlaceholder` | `string` |  | The search's placeholder; the provider's language's by default ("Search…"). |
| `onBulkDelete` | `(selectedIds: string[]) => void` |  |  |
| `onBulkExport` | `(selectedIds: string[]) => void` |  |  |
| `className` | `string` |  |  |

### DataTableFilters

| Prop | Type | Default | What it does |
|---|---|---|---|
| `className` | `string` |  |  |

### DataTableContent

| Prop | Type | Default | What it does |
|---|---|---|---|
| `className` | `string` |  |  |
| `emptyTitle` | `string` |  | What a table without a row says; the provider's language's by default ("Nothing to show"). |
| `emptyDescription` | `string` |  |  |

### DataTablePagination

| Prop | Type | Default | What it does |
|---|---|---|---|
| `pageSizeOptions` | `number[]` | `[5, 10, 20, 50]` |  |
| `className` | `string` |  |  |

## Examples

Each is a file, written as an application would write it.

- **Search, sort, filter, open** (`../examples/tables/data-table/orders.tsx`): Records to search, sort, filter and open, a page at a time. Its filters are one group of buttons: a list to tick for each column, each option with the rows it would leave (a search past seven), and two options as an on/off pair. A selection shows the basket of what can be done with it.
- **Loading, failed, empty** (`../examples/tables/data-table/states.tsx`): While the rows come, lines that breathe; refused, what the server said; none at all, the page’s own words (emptyTitle), which a search that finds nothing does not take.
- **Composed from its parts** (`../examples/tables/data-table/parts.tsx`): DataTable and its parts, for a page that puts its toolbar or its paging elsewhere: here the paging above the rows, with page sizes of its own.
- **Its state held by the page** (`../examples/tables/data-table/held-state.tsx`): state and onStateChange: the search, the filters, the sort and the page held by the page, which would keep them in its address for a link or a reload to show the same rows.
- **A selection the page holds** (`../examples/tables/data-table/held-selection.tsx`): selectedRowIds and onSelectionChange: the page knows what is selected; isRowSelectable leaves out the rows that cannot be (orders already sent).
- **Some of the rows there are** (`../examples/tables/data-table/partial.tsx`): total, where data holds only some of the rows (the newest): the table says what it holds of how many, in the page’s own words too (totalNote), and onLoadMore asks for more. It searches, sorts and pages over what it holds.
- **Paged by the server** (`../examples/tables/data-table/server.tsx`): paging="server": data is one page as the server gave it, total what its search and filters leave, filterCounts the rows each option would leave. The page asks by the state it holds (its page size among it); refreshing keeps the rows there, dimmed, while the next come.
- **As the page polls** (`../examples/tables/data-table/live.tsx`): live: a row the server brings is marked for a moment, the others glide, one that is gone fades first. What the reader does (a search, a filter, a sort, a page) is made at once: it is no news.
