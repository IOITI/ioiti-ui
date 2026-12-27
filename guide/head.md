## ioiti-ui

This application is made with ioiti-ui, its design system: the design, the components, the shell. What stands between
the two marks is written by `npx ioiti-ui guide` from the version installed: change nothing in it, and run it again
after an update.

### Before writing markup

What a page needs is, almost always, a component of the package. Look in the list below first: a page next door may be
older than the component: no model to copy.

- **Rows of records or figures**: `Table` (`density="compact"` for a screen of data, `"dense"` for figures read
  across, `"tight"` for a long list of them), never a `<table>` with classes of its own; its totals in a `TableFoot`,
  a long one under `maxHeight`. To search, sort, filter or page through them: `DataTable`, which takes a `total`
  where it holds only some of the rows, or `paging="server"` where the server gives each page.
- **A list cut short**: a `ShowMore` under it, never a silent `slice`.
- **Figures by two dimensions** (a sweep of two settings, things by period): a `Matrix`, never a `<table>` of
  tinted cells.
- **A chart on a canvas** (another library's): its colours from `useChartColours()`, given again when the look
  changes, never read from the stylesheet nor the chart made again.
- **The figures a page is about**: `KpiTile`s in a `KpiGrid`, never a grid of its own.
- **Terms and their values**: `DescriptionList`, where one of its layouts draws it.
- **The parts of a sheet, a dialog or a panel, each under its title**: `Section`, never a heading of its own.
- **Two to five choices, one chosen**: `SegmentedControl`. One thing on or off: a `Switch`.
- **What a control means, or why it is disabled**: a `Hint` (`IconButton` has its own, `hint`), never a `title`.
- **What leads to a page**: `ButtonLink`, `TextLink`, an `href` on a tab or a menu entry. Only actions are buttons.
- **Data that is fetched**: `QueryState query={…}` (loading, failed, an earlier answer dimmed, `empty`), its data
  to a function child; an action, `useAction` (`ioiti-ui/react-query`), its error `ErrorText error={…}`, its
  `Button pending={…} done={…}`.
- **Data that polls**: rows `live` (`TableBody`, `DataTable`, `LiveList`), keyed by id; `every` on its `QueryState`; a
  `Freshness`, never a pulsing dot.
- **What a button unfolds elsewhere**: `Fold`, never a bare `{open && …}`; one view for another: `Views`.
- **A list edited in the page**: `ItemList`; ordered by hand: `SortableList`; a row removed: `useRemoval`, to undo.
- **Text that streams**: `FollowEnd`. **Charts over the same time**: `ChartGroup`, the rows under them given their
  `moment`.
- **A chart or a log to look into**: `expandable` on its `Panel`. **A key for a button**: its `shortcut`.
- **A row that opens its page**: `TextLink variant="hover"`, in the words of the page's title.
- **Controls above what they govern**: `FilterBar`; parts side by side: `Columns`. The page is a column already.
- **What the reader chose** (a tab, a range, a table's search and page): in the address, `useAddressParam`,
  `useAddressRange`, `useAddressTable` (`ioiti-ui/react-router`).
- **A number, an amount, a percentage, a moment**: `useFormat()` (`formatNumber`, `formatMoney`… outside React),
  never written by hand.

### The rules of the design

- **Two values for every colour**: a token that has both (`text-muted-foreground`, `bg-surface`, `text-positive`).
  A colour named by hand (a palette's step, a hex, white or black) has its dark value beside it
  (`text-neutral-600 dark:text-neutral-400`), never one theme alone.
- **Text is 4.5:1 on its surface, and colour is never alone**: a status has its word, a change its sign.
- **One focus ring**, the stylesheet's: no ring of a component's own. A field that takes text shows its focus by its
  border.
- **The accent and the materials only add**: what is chosen or primary keeps its classes and adds `accent:` ones, a
  frame `inked:` ones; a card drawn by hand takes `glass-card`, as a `Panel` does.
- **One dialog at a time.** What opens beside its trigger is the package's (`Popover`, `DropdownMenu`), never placed
  by hand.
- **Motion is the package's**: a layer of your own takes `motionEntrances`; nothing loops.
- **Fixed to the window's foot**: `bottom` adds `var(--phone-bar-room,0px)`.
- **A test finds a component as a person does**, by its role and name, never its markup or classes.

### Where to read more

- **A component**: `{guide}/components/<Name>.md`, its guidelines, props and examples. Read it before using a component
  for the first time.
- **An example's code**: `{guide}/examples/`, a file each, written as an application would.
- **A page of a given shape**: `{guide}/patterns/`: figures (`DashboardPattern`), a list (`ListPattern`), a record
  (`RecordPattern`), a board of panels (`BoardPattern`), an editor (`SettingsPattern`), a tool (`ToolPattern`).
- **What a version changed, and what to do about it**: `{package}/CHANGELOG.md`, under Upgrading.
  `npx ioiti-ui-codemod` rewrites the names a version changed.
- **What this application wrote by hand that the package has**: `npx ioiti-ui doctor` says where, and what to read;
  with `--fix`, it writes a table, a grid of tiles, a bar of controls or columns as the component, no class moving.

### The components

Each is imported from `ioiti-ui` unless its line says otherwise.
