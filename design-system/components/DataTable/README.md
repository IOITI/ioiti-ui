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
