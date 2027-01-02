# Changelog

What changes from one version of ioiti-ui to the next, for an application made with it. A version is a git tag
(`v0.1.0`), which an application installs as `github:IOITI/ioiti-ui#v0.1.0` (`docs/releasing.md`); its GitHub
Release says the same as its section here.

From 0.24.0, a version's notes are in sections, in this order: **Added**, **Changed**, **Deprecated**, **Removed**,
**Fixed**, **Security**, then **Upgrading**, what an application does about them (a version that changes,
deprecates or removes anything has it). Each line starts with what it is about, an API's name where it has one.
What is not released yet is under [Unreleased]. The versions before 0.24.0 keep their one list, as they were written.

## [Unreleased]

## [1.20.0] - 2027-01-02

### Changed

- `Table`, `Matrix`: wider than its frame, as on a phone, a table keeps its first column in sight while the others scroll under
  it, the headings with it: a figure at the end of a row stood without the name of its row. Where that column would take more
  than three fifths of the frame, or holds a cell over several rows, it scrolls with the others, as before.

### Fixed

- `MultiSelect`: a name longer than the field is cut in it, its × in reach: it ran over the button that clears the field, and past
  the page's edge. It is whole in the list, ticked.
- `ComparisonTable`: a value, or the line under a plan's name, folds in its column, a long word too (a file's name, a setting's
  key): it was written over the next plan's. On a phone, a long name leaves the value of its row its room.
- `SignedValue`: an amount stays beside its sign. A browser may fold a line between a sign and a currency, and in a narrow cell "+"
  stood alone over "€5.00".
- `Tabs`, `DateRangeFilter`: never wider than the row they are in with others, where their tabs scroll and their buttons fold.
- `PageHeader`, `Panel`: a long word of their `description` folds, as one of their title does.

### Upgrading

- Nothing to do. A table whose rows are named by their second column too (a market, then a side) reads better with both in the
  first cell.

## [1.19.0] - 2027-01-01

### Added

- `Markdown`: a document written in Markdown, drawn in the design: headings, lists, code, tables, callouts (`> [!WARNING]`) and
  pictures, as GitHub draws the same file, never its HTML, and no link that could run a script. With `anchors`, each heading is
  a place a link leads to, under the id GitHub gives it. `resolveLink` and `resolvePicture` say where a link of the document
  leads and what serves its pictures, a dark one beside each; a press on one opens it large, at its own size at least, so that
  what is written in it is read on a phone too. A long name of code may take two lines, after one of its marks
  (`trade.config.position_management`). `InlineMarkdown` draws a line of it in a sentence or a cell. `markdownHeadings`
  gives a document's headings, for a `ScrollProgressNav`, and `markdownText` its words without their marks, for a search.
- `ScrollProgressNav`: `mode="side"`, a list in a column beside what it follows, for a document whose parts are too many, or their
  names too long, for one row. A part of a part, by the `level` of its heading, is set in.
- `Columns`: `by="room"`, its `from` a width of the room the columns have in place of the window's, for a page that a sheet
  pushes aside. As before without it.

### Changed

- What an application bundles, recorded again on purpose (`test/size-budget.json`): ioiti-ui whole 282.9 kB gzipped (276.6 in
  1.18.0), for `Markdown` and what reads its text, which an application that does not draw one leaves out; the template's CSS
  32.1 kB (31.8 in 1.18.0).

### Fixed

- Every component draws on a server (`renderToString`): the theme, the shell's drawer and what is drawn in `document.body` no
  longer ask for the document there. What opens over the page is drawn once it opens in a browser.
- `ScrollProgressNav`: the tenth part and those after it are numbered 10, 11… in place of 010, 011….
- `CodeBlock`: a block of one line without a label keeps its lower right corner, which the strip of its copy button covered.
- `Code`: a name that takes two lines has its frame whole on each.
- `CodeBlock`, `Table`, `Matrix`, `AdvancedDataTable` and `AIResponse`: in Safari, a line of code or a row that fits at last (a
  font come late) tells the page of no error any more ("ResizeObserver loop completed with undelivered notifications"). Its
  fade follows one frame later.

### Upgrading

- An application that gives its own whole catalogue of messages (`Messages`) adds the six words of `layout`: `calloutNote`,
  `calloutTip`, `calloutImportant`, `calloutWarning`, `calloutCaution` and `picture`. One that changes a few of them has
  nothing to do.

## [1.18.0] - 2026-12-28

### Added

- `Stepper`: steps that do not simply follow one another. A step takes its `state` (`StepState`: `running`, `warning`, `failed`,
  `outdated` and `skipped` beside `complete`, `current` and `upcoming`), drawn by its icon and said after its title; and, where
  the steps are `vertical`, its `action`, a button in sight at the end of its line, and its `content`, unfolded under it while
  it is the `current` one. `navigable="all"` lets every step be chosen, in any order, and `current={-1}` opens none. Its
  `description` takes any node. Without them, a stepper is as before.

### Fixed

- `Stepper`: "(completed)" is said apart from the title of a step done. A space was lost between the two.

### Upgrading

- An application that gives its own whole catalogue of messages (`Messages`) adds the five words of `status`: `stepRunning`,
  `stepWarning`, `stepFailed`, `stepOutdated` and `stepSkipped`. One that changes a few of them has nothing to do.
- A test that finds a step done by its name (`Customer(completed)`) has a space in it: `Customer (completed)`.

## [1.17.1] - 2026-12-28

### Fixed

- `ToastProvider`, `PromptComposer`: a toast stands above the field a message is written in, wherever it is at the foot of the
  window (held there by a page, in a sheet), and rises with it as its text grows. It lay over the field and its Send button
  until it left. Over a field that is higher up, or beside it, a toast stays in its place.

## [1.17.0] - 2026-12-28

### Added

- `ioiti-ui/phone.css`: how a phone's page is read once the window scrolls it, and the ground of a material past the window's
  edges. It is in `styles.css` and `design.css`: only an application that imports the stylesheets one by one adds it.

### Changed

- `AppShell`, `RouterAppShell`: with `phoneBar`, a phone's page takes the whole screen. The window scrolls it, no longer a
  frame of the shell, so that the browser draws it under the clock and under its own bar, where Safari left a band of plain
  colour, and gives that bar's room back as the page is read. A tap on the clock goes to the top of the page, and the page
  pulled down is loaded again, as any other. Back still brings it where it was left. A wider window, and a shell without
  `phoneBar`, are as before.
- `useMainScroll`: on such a phone, it gives the window's own element (`<html>`). Its `scrollTop`, its `scrollTo` and its
  `scroll` are the page's; what is seen of it is the window, not its `getBoundingClientRect()`.
- The glass, sticker and print materials: on a phone, their ground goes on under the clock and under the browser's bar.
- `Dialog`, `Sheet`, `SpotlightSearch`, the sidebar's drawer, the bar of a phone, a panel made large: they hold the page still
  by one count, let go with the last of them. Two closed in the order they were opened in could leave the page held.

### Fixed

- `ScrollProgressNav`: gone back to the top of the page at once, above its first part, it marks the first one. The part left
  stayed marked.

### Upgrading

- What an application holds `sticky` to the foot of a page adds the bar's room, as what it fixes there does: a composer's
  `sticky bottom-3` is `sticky bottom-[calc(var(--phone-bar-room,0px)+0.75rem)]`. It stood above the bar by itself. `SaveBar`,
  `SelectionBasket` and `FollowEnd` still do.
- Nothing of an application's own should be fixed along the top or the foot of a phone's window, as wide as it: Safari paints
  the place of the clock, or of its bar, in its colour.
- A test in a browser that scrolls `<main>` at a phone's width scrolls the window (`window.scrollTo`).

## [1.16.1] - 2026-12-27

### Changed

- What an application bundles, recorded again on purpose (`test/size-budget.json`): `ioiti-ui/code` 31.2 kB gzipped (29.8 in
  the budget before, 1.11.0's). What its hints and its buttons have learnt from 1.13.0 to 1.15.0 is 1.4 kB of it, this
  version's repair of a hint's focus 0.1 kB.

### Fixed

- `Hint`, `Tooltip`: a list opened by a press or a tap no longer comes with the hint of its first control over it (the bell's
  "Mark them all as read", the live result in the bar of a phone). The focus goes to that control all the same; its hint shows
  when a key brought it there, as the guidelines say. So in Safari before 27 too, to which the focus that follows a press on an
  icon is one of the keys'.
- `AppShell`, `RouterAppShell`: the bar of a phone (`phoneBar`) gives its room up as a page is read in Safari before 27 too. Once
  what it holds was opened by a press and closed, it stayed whole there, for the same reason. Nor does a `PeekLink` open its
  card at such a focus, or a row its moment of a `ChartGroup`.
- `CandlestickChart`: given more room or less, by a panel made large, by the window or by the sidebar, it keeps the bars it
  shows. They kept their width instead: a whole day left the start of a wider plot empty, and lost its first hours in a
  narrower one.
- `Panel`: `expandable`, its button stays beside the title. Under a description longer than its line, it stood alone on a line of
  its own, on any window; with an `action`, both go under the description, as the action did.
- `FollowEnd`, `useFollowEnd`: a part that gets shorter where it glides (a step of `AIAgentActivity` once done), or a
  `PromptComposer` beside it being written in on several lines, no longer passes for the reader scrolling up: the view stays at
  the foot of what is followed, and where it was once it is over.
- `FollowEnd`, `useFollowEnd`: what comes with the end is in sight too where it glides in (the last lines of an `ItemList`, the
  last steps of an `AIAgentActivity`). The view stayed where the foot was before them.
- `FollowEnd`, `useFollowEnd`: what was over and is written on (`live` again) leaves the reader where they are, "Latest" there to
  lead them on; at its foot, it is followed again. It took them to its foot from wherever they were reading.
- `ItemList`, `Fold`, a field's message, the tables and the lists that are `live` or given a `removal`: what closes up at the
  foot of a page brings down what is above it as it does. The page moved by the whole of it at once: in Safari, and in every
  browser for the rows of a list or of a table, the last of which then came back up. What stands under a table comes up with
  its last rows too.
- `ItemList`, and the lists and tables given a `removal`: Enter held down on the button that takes an item away takes that one
  alone. The focus went on to the next one's button, which the same Enter pressed too, then to the one after it.
- `Toast`, `UndoToast`, and those of a `ToastProvider`: on a phone, a message has the width of the window for its words. It had
  half of it, or 280 px, and cut what it said after two short lines.
- `SelectionBasket`, and through it the selection of a `DataTable`: the toasts stand above it at the foot of the page or of the
  window, as above a `SaveBar`. The Undo of rows just removed hid what could be done with the next ones chosen.
- `Playback`: given another day, or a part of the one it had (`from`, `to`), it shows all of it unless the moment it stood at is
  in it. Paused earlier than the new one begins, it drew all of that as still to come. Played, it plays the new one from its
  start.
- `SortableList`: let go of over a list its page read again meanwhile, an item goes beside what it was put beside. The one that
  had taken its place moved in its stead.

### Upgrading

- Nothing to do.

## [1.16.0] - 2026-12-27

### Added

- `AppShell`, `RouterAppShell`: `phoneBar`, one bar at the foot of the page on a phone (under 768 px), under the thumb, in place
  of the top bar and of the drawer. It says where the page is, with a step back, and holds the states; pressed or drawn up,
  it is the whole menu. A page scrolled down gets its room back.
- `PhoneBarOptions`: what else that bar holds, `end` beside the page's name, `menuEnd` at the head of the menu (the whole
  `topBarEnd` by default), `onSearch` for a "Go to a page…" under the thumb.
- `StateSummary`, `NotificationBell`, `StatusIsland`, `Popover`: in that bar, what they open opens in it, one at a time.
- `--phone-bar-room`: what that bar takes of the foot of the window, for what an application fixes there. What is sticky in a
  page stands above it by itself.
- `useMessages().shell`: `backTo` ("Back to Orders") and `goToPage` ("Go to a page…"), in English and in French.

### Changed

- The template: its shell has the bar of a phone (`phoneBar`).
- What an application bundles: the bar of a phone comes with the shell, 4.7 kB gzipped more in `ioiti-ui/react-router`
  (74.3 kB, recorded again on purpose: `test/size-budget.json`). The template's JavaScript is 255.3 kB (251.5 in 1.15.0), its
  CSS 31.5 kB (30.5). `Button` alone weighs what it did.

### Upgrading

- Nothing to do: without `phoneBar`, a phone has the top bar and its drawer as before. To have the bar, give it, with what is
  looked at all day in its `end` and the rest of `topBarEnd` in its `menuEnd`. A test of an application at a phone's width
  then opens the menu by the button named "Navigation, …", in place of "Open navigation".

## [1.15.0] - 2026-12-27

### Added

- `CandlestickChart`: `animated`, `false` for one that is drawn at once wherever it is sent.
- `TableRow` and `LiveListItem`: `moment`; `DataTable`: `rowMoment`. In a `ChartGroup`, a row is read with the charts: pointing
  at it, or the keys on what it holds, reads its moment there, and a chart that is read lights its rows. A moment, or
  `{ from, to }`, how long it lasted.
- `Playback`, in a `ChartGroup`: a day played again. What is to come is faint in `LineChart`, `FanChart` and
  `CandlestickChart`, a line and dots go along them, and the rows that have a `moment` are lit as it happens. A button, a
  handle, three speeds; `value`, `playing`, `duration`, `speeds`. `usePlayedMoment` gives its moment to the page's own
  figures.
- `LineChart`: `overview`, all of it in a strip under the axis, the stretch shown a window on it, held by its middle, by an
  edge or by the keys. The chart follows the hand, and those of its `ChartGroup` too where the group has a stretch;
  `onSpanChange` is told once, as it is let go of.
- `Panel`: `expandable`, a button in its header that opens it large, over the page. The same panel, what is in it as it was,
  its charts, its logs and its capped tables as tall as the window lets them be; Escape puts it back. `expanded`,
  `defaultExpanded`, `onExpandedChange`.
- `Button`, `IconButton`, `ButtonLink`: `shortcut`, a key that presses it, seen pressed, once however long it is held; in the
  dialog that holds the button too, where every other key waits. A screen reader says it with the button's name,
  `ShortcutsDialog` lists it in the button's words, and Alt held shows each key beside its button. `useShortcut`: `control`,
  the same for a control of the application's own.
- `Kbd`: a modifier alone, `keys="alt"`.

### Changed

- `CandlestickChart`: it glides where it is sent (a `focus`, a period, a key), the scale of its prices with it, stepping back
  first when that is far away. A bar that comes pushes the others along. The reader's hand stops it; another `view` is there
  at once.
- `KpiTile`, `KpiStrip`: once a tab hidden for a minute or more is come back to, each figure asked again and again says at the
  first answer by how much it changed meanwhile ("+€310.20 since 14:02"), in place of the line under it, for eight seconds,
  longer while pointed at. Nothing at an ordinary refresh, nor where the two figures cannot be compared for sure.
- `Alert`, `ErrorText`: drawn under a condition of the page's own (`{error && <Alert>…</Alert>}`), they unfold as they come and
  fold as they go, the page making room; nothing to wrap. One that comes with its page, its panel or its answer is simply
  there. A test still sees them come and go at once.
- `Table`, `DataTable`, `Matrix`, `CodeBlock`, the tables of `AIResponse`: wider than their room, they fade out over 24 px on
  the side where there is more, at rest too. A control the keys reach in them is brought past the fade.
- `DateRangeFilter`, `Matrix`: the fill of the range chosen, the bar of the cell chosen and the ring of the one set apart go to
  their new place.
- `StatusHistory`: as a slot of time passes (told by the slots' `at`), the strip moves along by its block.
- `ExportButton`: it says "Exported" for a moment, to a screen reader too.
- `AIResponse`: each word fades in as it is written, then is one text with the rest.
- What an application bundles, recorded again on purpose (`test/size-budget.json`): ioiti-ui whole 267.0 kB gzipped (247.8 in
  the budget before), two thirds of what is new a day played again and the strip under a chart; `ioiti-ui/react-router` 69.2 kB
  (64.9), `ioiti-ui/candles` 37.9 kB (34.2). The template's JavaScript is 251.1 kB (234.0), its CSS 30.5 kB (29.0). `Button`
  alone weighs what it did.

### Fixed

- What unfolds in a box of a height of its own (a sheet's body, a card as tall as its neighbours) no longer jumps: a field's
  error, `Fold`, `ErrorText`.
- `Dialog`, `Popover`: they grow evenly with what unfolds in them, without a step back at first.
- A hint, a menu, a toast or a dialog that opens or closes no longer has the browser restyle the whole page: under 1 ms
  where a page of 10,000 elements took 30. A class of `AgentActivity`, in every application's stylesheet, did it.
- `LineChart`, `FanChart`, `BarChart`, `FunnelChart`, `StatCard`: with nothing read in them, Escape closes the dialog around
  them; it was lost. `ActivityHeatmap`: it gives up the cell read first.
- `useShortcut`: a key that what has the focus takes for itself stays its own: Enter and Space on a button, the arrows on a
  slider or in a box that scrolls.
- `CodeBlock`: the focus ring of code that scrolls is whole; its block cut it on three sides, or all four.
- The corner between two scrollbars is clear: it was white in dark.
- `ChartGroup`: its candles read the bar that holds the moment, not the one that begins the nearest to it: the afternoon was
  read on the next day's.
- `FollowEnd`, `useFollowEnd`: the least scroll up lets go. Within two lines of the end, which is all there is to scroll in a
  text that has just outgrown its frame, the next line took the reader back down. A tall block that comes right after another
  is followed as well: the view let go by itself. And what ends as the view goes back to its end takes it all the way there:
  it could be left a few pixels short.
- In Safari, a page that holds a lot no longer stands still as one thing takes another's place: the word of a `Badge`, the
  icon of `ThemeToggle`, a menu in a `DropdownMenu`, the centre of a `DonutChart`, a step of `ProductTour`, what
  `RequestStatus`, `AIResponse`, `TopologyMap` and `UndoToast` show. Safari styled the whole page again for each, 300 ms at a
  time on a page of 23,000 elements.
- In Safari, what is held by hand leaves the page's words alone. A toast pushed quickly had its own selected, and the next push
  dragged them as text, the toast still there; a stretch chosen on a `LineChart` by a hand that left the chart selected
  hundreds of the page's, a `Sheet`'s grip its title; an item of a `SortableList` could not be dragged where the words around
  it were selected.
- `FileUpload`: its list fades where it was once the last file is off it, where it dropped by 16 px first.

### Upgrading

- Nothing to do.

## [1.14.0] - 2026-12-26

### Added

- `Fold`: what a button that stands elsewhere opens unfolds, what is below making room, in place of a bare `{open && …}`.
- `Views`: one view in place of another in the same box, from its side where they have an `order`.
- `ItemList`: a list the reader adds to and takes from, in your own markup, which makes room.
- `FollowEnd`, `useFollowEnd`: what is being written kept in sight to its end; scrolling up lets go, "Latest" leads back.
- `SortableList`: a list put in order by its grips, with the pointer, a finger or the arrows; `name` sends the order.
- `useRemoval`: a removal with the time to undo it. The row leaves at once; undone, it is back in its place, marked.
  `DataTable`, `TableBody`, `LiveList` and `ItemList` take its `removal`. Its toast stays as the page changes.
- `ChartGroup`: `LineChart`, `FanChart` and `CandlestickChart` read together, at the same moment.
- `LineChart`, `ChartGroup`: `span`, `defaultSpan`, `onSpanChange`, a stretch of time chosen by dragging across a chart or by
  the keys, and `param.span` to keep it in the address.
- `UndoToast`: `wrapperStyle`, `onExitComplete`, as `Toast`.
- `npx ioiti-ui doctor`: advice for a part that jumps open under a button (`fold-by-hand`).

### Changed

- `TopologyMap`: its cards glide to their places with their links, one that comes fades in as its link is drawn to it, one
  that goes fades with its own, and a state that changes marks its card for a moment.
- `Toast`, `UndoToast`: pushed sideways or to their edge, they are closed, as by their button. Their time stops while they are
  held, and their words can be selected with a mouse.
- `LogViewer`: "Jump to the end" glides there.
- What an application bundles, recorded again on purpose (`test/size-budget.json`): ioiti-ui whole 247.8 kB gzipped (229.6 in the
  budget before), for the eight features above; one component alone weighs what it did.

### Fixed

- `LineChart`, `FanChart`: the table they give screen readers was written again at each moment read, a date format made for
  each of its rows; it is written once for its data. Reading a chart of 500 points no longer drops frames.

### Upgrading

- A test that reads where a `LogViewer` is scrolled right after "Jump to the end" waits for it (`waitFor`).

## [1.13.0] - 2026-12-26

### Added

- `AuthLayout` takes `step`: which of its steps the form of a sign-in is (a password, then a code). Another one comes from its side
  as the one before it goes.

### Changed

- `SkeletonReveal`: its content is there at once and fades in as the skeleton fades, the box gliding to its height. It
  waited for the skeleton to be gone, then the page jumped.
- `MultiSelect`, `FileUpload`, `FilterBar`, `ChangeList`, `CheckList`, `DescriptionList`, `NotificationBell`, `AvatarGroup`,
  `PromptComposer`'s attachments: a list makes room. An item that comes fades in as the others give it its place, one that
  goes fades where it was as they close up, and the list glides to its height. The focus of an item that goes is given to
  the one in its place. `ChangeList` and `DescriptionList` tell their rows by their label, no longer by their place.
- `Button`, `ButtonLink`, `CopyButton`: the width glides to the words an action gives them, as a badge's does, the spinner
  and the words fading in; not in a table, where it is taken at once. A button that works dims in a fade. `IconButton`'s icon,
  a password's eye and `CopyButton`'s fade from one to the next.
- `InlineEdit`: reading and editing glide from one height to the other, its error unfolds, and a check is drawn in the
  pencil's place once saved. `DragToConfirm`: its fill goes on to the end with the thumb, and its check is drawn.
- `Slider`, `RangeSlider`: a press on the track or a key sends the thumb and the fill there, in 200 ms; dragged, they are
  under the finger at once. The thumb is drawn by the slider, over it the browser's own input still, unseen.
- `Calendar`: a range is one band a week, which grows to the day chosen. `ResizablePanels`: a key or a double click sends a
  panel to its size. `Sheet`: one that pushes slides in as the page makes room for it.
- `SpotlightSearch`, `Combobox`, `MultiSelect`: at each letter the rows are there at once, and the edge of what shows them
  glides to their height.
- `QueryState`: what comes where a skeleton was, or where there was nothing, comes one block after the other, and the
  `Panel` it is in glides to its height. `DataTable`: its skeleton, its rows, the words for none and for a failure stand in
  one frame that glides. `PageHeader`'s title fades in over its skeleton, `Avatar`'s picture over the initials.
- `LineChart`: a series hidden fades as the others take its room, and comes back where it is, in a stack too. The moment
  read goes from one to the next with its tooltip, and fades with it (`FanChart` too). `ChartLegend`'s words, line and
  swatch fade with the series.
- `DonutChart`: its segments are told by their label, and the figure in its middle no longer waits for the one before it.
  `ActivityHeatmap`: a week that passes pushes the others along. `StatCard`: there in 320 ms, not in 1.6 s.
- `Sidebar`, `NotificationBell`, `StateSummary`, `SelectionBasket`, `DataTable`, `ProgressBar`: the digits of a count that changes
  roll, and its box glides to its width. Never in the cells of a table.
- `KpiTile`, `Meter`, `StatCard`, `SignedValue`: a tone that changes fades to the next. `CheckList`, `InteractiveTimeline`: a check
  that passes in front of the reader is drawn. `RecoveryLedger`: the mark of the entry in use goes to the one restored.
  `WorldClock`: a minute that passes rolls its figures; a second does not.
- `NotificationBell`: the dot of something wrong beats once as it is shown, no longer for as long as it is not read.
- `AIAgentActivity`: a new step fades in as the others make room for it, the line grows to it, and its spinner ends in a
  drawn check. `AIResponse`: what it was doing gives way to its first words, its sources and actions unfold.
  `PromptComposer`: its field glides as lines are added and once it is sent; Send and Stop take each other's place.
- `Tooltip`, `Hint`, `PeekLink`: one after another, the next opens at once, from where the one before it was.
- `Popover`: it glides to the height of what it now holds.
- `ToastProvider`: those that wait show as edges behind the one read, two at most; they are still read out one at a time.
  `UndoToast`, `StatusIsland`: their words change in place. `ScrollProgressNav`: its menu on a phone opens as what floats.
- `Sidebar`: folding, its words fade together as the width glides, and its entries go to their places in the rail; the mark
  of the page shown goes from an entry to a page under it.
- `TopBarTrail`, `Breadcrumb`: the steps that stay are still, the new one comes from its side. `Stepper`: the number gives way to its
  check. `LookPicker`: one mark, which goes to the look chosen. `UserMenu`: its chevron turns. `AuthLayout`: its notice unfolds.
- What an application bundles, gzipped: `Button` alone 15.6 kB (14.6 in the budget before), for the glide of its width, which most
  components share; `ioiti-ui/react-router` 64.9 kB (61.0). The template's JavaScript is 237.8 kB (234.0).

### Fixed

- `LineChart`, `FanChart`, `BarChart`, `FunnelChart`, `ActivityHeatmap`, `LiveLineChart`: a tooltip keeps its words as it
  fades. It emptied first.
- `FunnelChart`: the pointer and the keys are answered at once. Each part waited again the time it had waited to arrive, up
  to a second.
- `ToastProvider`: a toast being read stays, however many come behind it. The sixth took it away.
- `StatCard`: its marker goes from point to point at once where motion is reduced.
- `RecoveryLedger`: a long one is there within half a second. Its fortieth entry waited two.
- `DataTable`: its rows come back from being dimmed in the fade they went in.
- `SkeletonReveal`: no filter is left on its content, which kept the glass in it from what is behind.
- `Select`, `Combobox`, `SplitButton`, `Accordion`, `Disclosure` and every other chevron: it turns at once where motion is reduced. It
  turned in 200 ms there too.

### Upgrading

- Nothing to do in an application: it all comes with the version. What follows is for its tests.
- What leaves is in the page a moment longer, out of a screen reader's reach where something takes its place (a chip taken
  away, the words of a `Sidebar` that folds, a `QueryState`'s skeleton, a series hidden). A test that expects it gone waits for
  it (`waitFor`), as for everything that leaves.
- A count (a `Sidebar`'s badge, the bell's, `SelectionBasket`'s, `ProgressBar`'s) found by its words is an element inside its box.
- `Tooltip`, `Hint`, `PeekLink`: a test that goes from one to another finds the next open at once, without its delay.
- `Slider`, `RangeSlider`: the thumb seen is drawn; the native input is above it, unseen, with its value, its keys and its
  name as before. An application that styled `::-webkit-slider-thumb` by hand styles nothing any more.

## [1.12.0] - 2026-12-26

### Added

- `TopologyMap` (`TopologyMapProps`, `TopologyNode`, `TopologyLink`): what runs and how each part reaches the others, a
  card for each server and a line for each link, in its tone and with what it says of itself. One card under the other
  where there is no room, the links a list under them.
- `layout.topologyLinks` and `layout.topologyLink` in the catalogue ("Links", "Paris to Lyon").

## [1.11.0] - 2026-12-26

### Added

- `KpiTile`, `KpiStrip` and `LiveLineChart`: `animate`, for figures whose digits move as they change, up as one rises and
  down as it falls. They do so by themselves in a `QueryState` that says how often it asks (`every`); `animate={false}`
  draws a change at once there too.
- `Badge`: `done`, for a state that has ended well: a check in the dot's place, drawn as it comes true in front of the
  reader, simply there otherwise.
- `WorkState` (`WorkStateProps`): work that ends in front of the reader and leaves something, a run and its report. Ended
  well (`done`), the `ProgressBar` it holds fills to its end and a check is drawn, then the box opens to the result, whose
  blocks come one after the other: about 700 ms, the result in the page from the first moment. Failed or stopped, what it
  leaves takes the work's place in a fade. Over before it was shown, its result alone. A screen reader hears its end once
  (`doneText`), and the focus goes from a button of the work to what it left.
- `status.finished` in the catalogue ("Finished").
- `PageHeader`: `title` may be left out while its record loads. The name of the row that led to it stands in its place, in
  the trail and in the browser's tab, a skeleton where nothing said it. A link says its words are the name of its page with
  `data-page-name`, which `TextLink variant="hover"` writes by itself.
- `AppShell`: `visitKey` and `returned`, for Back and Forward: which visit to a page it is, and whether one came back to it.
  `RouterAppShell` gives both.
- `TabPanel` (`TabPanelProps`): the view of a tab where the page draws it itself, under a `Tabs` with
  `renderContent={false}`. Given the same `tabs` and `value`, it comes from its tab's side as the one before fades, and the
  box glides to its height, as in a `Tabs` that draws its content. It is its tab's panel, named by it; under tabs that are
  links, no panel.
- `motionEntrances.fold`: how what unfolds in the page arrives and leaves, by its height, or by its width
  (`fold('width')`).
- `motionEntrances.palette`: how the search arrives and leaves, as what floats where the look is flat, as a dialog in the
  others.
- `glass-opens`, beside `glass-float` on a layer that opens: what its look draws as it comes, a light going once along the
  edge of glass, the relief closing under a sticker. The package's popovers, menus, dialogs and toasts carry it.

### Changed

- `LineChart`, `FanChart`, `Sparkline` and `StatCard`: new data glides in (320 ms). It was drawn at once. The window, the
  scale and the points move together, each point told by its moment: one that comes grows from the end of the line, one
  that leaves goes out under the edge of the plot, the marks of the axes fade in and out. The tooltip, the keys and the
  table give the new data from the first moment. Another chart's data (more than half of its points were not there), one of
  more than 1,500 points and a width that changes are drawn at once, as before.
- `BarChart` and `BarList`: a category, or a row, is told by its label, no longer by its place, where no two have the same
  one: a new day pushes the others along, a ranking moves its rows. More than 300 bars, and another chart's data, are drawn
  at once.
- `StatusHistory`, `ActivityHeatmap` and `Matrix`: a cell whose state or whose figure changes fades from one colour to the
  other.
- `QueryState` with `every`: the figures of the `KpiTile`, `KpiStrip` and `LiveLineChart` it holds, their changes and a
  `SignedValue` given as a tile's value move the digits that changed as an answer comes. The answer to another question
  (other days), and one in another unit or with other decimals, are drawn at once.
- `AppShell`: another page comes from where it stands beside the one left, its blocks one after the other: from below or
  above, as in the menu; from the right for a page under it or for a neighbour its link says is next (`rel="next"`), from
  the left on the way back up or for the one before (`rel="prev"`). Any other rises 6 px, as every page did. Back and
  Forward are still at once.
- `AppShell`: the name of a row grows into the title of the page it opens, where both say the same words. Any link that is
  its words alone does so, in sight in the page.
- `RouterAppShell`: Back and Forward bring a page back as it was left: where it was scrolled, once its content is there, the
  row (on a phone, the card) that was opened marked for a moment and its link in focus. The reader who scrolls, presses or
  types meanwhile keeps the page where they are. It opened at its top.
- `Badge` and `StatusBadge`: one whose word changes glides to its new width (in a table, it takes it at once), and one
  whose tone changes fades to its new colours. Both were at once.
- `StateChip`: one that comes into the top bar in front of the reader unfolds there. It was there at once.
- `RequestStatus`: its badge and its words fade from one step to the next. They were cut.
- `Tabs`, `StepPanels` and the ends of `TimeRangePicker`: the view chosen comes from its side as the one before fades, in
  the page and in use at once, and the box glides to its height. It waited for the other to be gone, then the page jumped.
- `Dialog`: it glides to its new height as what it holds changes, its buttons with its edge. It jumped.
- `Field`, `FormMessage`, `ErrorText` given an `error`, `ConfirmAction`, `SaveBar`, `SelectMenu`, and a refresh that failed in
  a `QueryState`: a message unfolds, what is around it making room, and folds away. It pushed the page at once.
- `Accordion`, `Alert`, `Disclosure`, `ComparisonTable`, `RecoveryLedger`, `InteractiveTimeline`, `AIAgentActivity`,
  `AIResponse`, the rows and the bar of chosen rows of `DataTable`, the groups of `Sidebar`: what folds opens in 320 ms and
  shuts in 150 (`motionEntrances.fold`), its chevron turning in 200. Each had times of its own. What `RecoveryLedger`,
  `AIAgentActivity` and `DataTable`'s bar have open at first is simply there.
- `QueryState`: what it holds dims, and clears, in a fade as the next answer is asked for and comes. It was at once.
- What is pressed gives and comes back in one short transition: the pages of a `DataTable`, `ShowMore`, `PromptComposer`'s
  Send, the choices of a `ComparisonTable`, the buttons of an `AIResponse`, of a `LiveLineChart` and of a `NotFoundState`
  among them, which snapped.
- `DropdownMenu`, `ContextMenu`, `SelectMenu`, `MultiSelect` and `SplitButton`: one ground goes from row to row, under the
  pointer or the arrows, as `Combobox`'s did, and the rows never move. Each row had its own, which faded in and out.
- `DropdownMenu` and `ContextMenu`: the pointer gives the focus to the row it moves on, and the arrows go on from there. Two
  rows were marked at once, the pointer's and the one in focus. A finger that scrolls gives none.
- `SplitButton`: the pointer takes its menu to an option as it moves. An option that came under a pointer at rest, as the
  menu opened, was taken for it.
- The focus ring closes on what takes the focus from the keyboard, from 9 px around it to its place, 2 px, in 200 ms, in the
  ring's colour from the start. An element that has an animation of its own keeps it, its ring there at once.
- `motionEntrances`: each look moves as what it is made of. Under Glass, a popover, a menu or a dialog comes forward from
  98.5 % of its size, in 320 ms, as a light goes once along its edge; under Sticker, it is put down from the upper right,
  turning by 3° (a dialog and the search, by 1°), its relief closing under it, and peeled off the same way in 200 ms; under
  Print, it is stamped, from 107 % in 150 ms, and fades away. A toast and a bar move so from their edge. The same in every
  look before. Flat, a tooltip, a sheet and a scrim are as they were.
- `DataTable`: the list of its columns arrives and leaves as what floats. It was there, then gone, at once.
- What an application bundles, recorded again on purpose (`test/size-budget.json`): ioiti-ui whole 230 kB gzipped (14.7 kB
  more than 1.10.0, half of them what draws a chart on its way), its router's entry 61 kB (where a page comes from, and
  Back's return), the template 234 kB (6 kB more). `Button` alone is as it was (14.6 kB).

### Fixed

- `LineChart`, `FanChart`, `BarChart`, `DonutChart` and `FunnelChart`: a chart first drawn without data is as wide as its
  container once it has some. It kept the width it has before it is measured, 480 to 640 px.
- `LineChart`, `FanChart` and `BarChart`: new data with fewer points no longer throws, under a pointer at rest on one of
  those gone.
- `LiveLineChart`: no dot is drawn before there is a line for it to be the end of. With a single value it stood at the corner
  of the chart, out of its plot.
- `NotificationBell`: it shakes as a notice comes. It did as one was read, too.
- `DropdownMenu`, `SelectMenu`, `MultiSelect`, `Combobox`, `SplitButton` and `SpotlightSearch`: the row the keys are on is
  outlined where a browser forces its own colours (the contrast themes of Windows). Nothing told it from the others.
- `DropdownMenu`: a dangerous action in focus stands on the neutral ground. On the accent's tint, its red was read under
  4.5:1 in six looks of the dark theme.

### Upgrading

- `KpiTile` and `KpiStrip` in a `QueryState` with `every`: a test that finds a figure by its words finds an element inside
  its line, not the line itself.
- `Tabs`, `StepPanels`: for 150 ms the view that leaves is in the page beside the one chosen, `inert` and out of a screen
  reader's reach. A test that finds what both hold by its words finds two; by its role, one.
- `Tabs` with `renderContent={false}`: put what you draw under them in a `TabPanel` for it to move as the rest does.
  Nothing else to do: without it, a view changes at once, as before.
- `DropdownMenu`: a test that moves the pointer over a row, then presses an arrow, goes on from that row.
- `motionEntrances` reads the look as it is called: call it where the layer is drawn
  (`<motion.div {...motionEntrances.floating('bottom')}>`), not once in a constant of a module, which would keep the look
  shown as it loaded. Take its `animate` with its `initial`: under Sticker, it is what turns the layer back.
- An `onAnimationEnd` of the application's hears the focus ring's animation (`ioiti-settle`) end on any control in the element
  it is on: look at the event's `target`.

## [1.10.0] - 2026-12-25

### Added

- `TableBody` and `DataTable`: `live`, for rows that come and go by themselves, on a page that polls its server. One that
  comes is marked for a moment (the ground of a hovered row, a 2 px bar of the accent at its start: 2.4 s), the others
  glide to their new place, one that leaves fades first. What the reader does is made at once: a `DataTable` knows its own
  search, filters, sort and pages, and the server's answer to them; a `QueryState` around the rows knows the answer to
  another question (other days); a list the page makes itself (a filter of its rows) takes a `key`.
- `LiveList` and `LiveListItem`: the same for a list, whose items are its children.
- `Freshness`: whether what a page shows is live. Its dot beats once for each answer of the server; once two are missing it
  is grey and says how old the figures are ("12 s ago"); after six, a failure, no network or a stream closed, "Cut off",
  which a screen reader hears, as it does their return. It follows a query the page asks again (`query` and `every`), or a
  stream (`connected`, `at`). Time spent with the tab hidden is not counted.
- `QueryState`: `every`, how often its query is asked again (its `refetchInterval`). Once two answers are missing, the
  `SignedValue`, `LiveValue`, `KpiTile`, `KpiStrip`, `StatCard` and `LiveLineChart` it holds are muted and said stale by
  themselves, unless their own `stale` says otherwise. `QueryLike` has a `dataUpdatedAt` for it, and an `isPaused` (no
  network), which TanStack Query's result has already.
- `useFreshness` (`FreshnessSource`, `FreshnessReading`, `FreshnessState`): the same for a figure of the application's own.
- `KpiTile`, `KpiStrip`, `StatCard`, `LiveLineChart`: `stale`, as `SignedValue` and `LiveValue` have it. The button of a
  `LiveLineChart` then says "Waiting", no longer "Live" (`chart.waiting` and `chart.pauseWaiting` in the catalogue).
- `status.live`, `status.cutOff`, `status.cutOffSaid` and `status.liveAgain` in the catalogue.
- `Button`: `done` and `doneText`, once the action it started is done (`done={save.isSuccess}`). A check is drawn beside
  "Saved" for 1.5 s, at full strength though the button may be disabled by then, and a screen reader hears it. The button
  is as wide as the widest of its words from the start.
- `landOn`: brings an element in sight and marks it for a moment, for what an action made or the first field to correct. One
  that only holds a panel is outlined along that panel's corners.
- `field.saved` in the catalogue.
- `motionEntrances` (its type, `MotionEntrance`): how each role arrives and leaves, for a layer an application draws of its
  own (`<motion.div {...motionEntrances.floating('bottom')}>`): what opens beside its trigger (`floating`), a `tooltip`, a
  `dialog`, a toast or a bar over the page (`bar`), a `scrim`.

### Changed

- `Popover`, `DropdownMenu`, `MultiSelect`, `Combobox`, `SelectMenu`, `SplitButton`, `DatePicker`, `LookPicker`,
  `NotificationBell`, `PeekCard`, `Tooltip`, `Dialog`, `ProductTour`, `SpotlightSearch`, `Toast`, `UndoToast`,
  `SelectionBasket`, `SaveBar`, a `DataTable`'s filters and the tips of a folded `Sidebar` arrive and leave as their role
  does (`motionEntrances`), where each had a size and a distance of its own (0.94 to 0.98, up to 24 px). They grow from
  0.97: 4 px from their trigger, on whichever side they are, 2 px for a tooltip, 16 px from the edge of the page for a
  toast or a bar.
- `AnimatedNumber`, and so `SignedValue` with `animate` and `ContextMeter`: the digits that changed move alone, one step, up
  as the figure rises and down as it falls. Each rolled through those between, backwards from 19 to 20, and a figure that
  gained a digit (999.90 to 1,000.30) was drawn anew: its places are now counted from the last digit, and those it gains
  open. A change that comes before the last one has settled (320 ms) is shown at once. `stiffness`, `damping` or `mass`,
  given, move the digits on that spring; without them they follow the design's curve.
- `AppShell`: the part of a page its address names (`#part`) is outlined for a moment (2 px of the accent, 2.4 s), a table's
  row marked as one that came; one taller than half of the page's frame is not. It stops at the page's own padding, 16 px
  under the top bar on a phone and 24 px from 640 px up, where it touched it.
- `SaveBar`: closed as its save ends (`pending`), it says "Saved" for a second, then leaves; closed while the save is still
  on its way, it waits for its end. Discarded, or closed without a save, it leaves at once, as before.
- `CopyButton` and `RequestStatus`: their check is drawn, from its short stroke to its long one.
- `isPlainClick` takes the browser's own event as well as React's.
- `LiveLineChart` and `StatCard`: their latest point, and the dot beside "Live", beat once as a value comes. They pulsed
  for ever, whether or not one did.
- What an application bundles, recorded again on purpose (`test/size-budget.json`): ioiti-ui whole 215 kB gzipped (live
  rows, freshness and the marks: 4.8 kB more than 1.9.0), `Button` alone 14.6 kB (its check, and what it says once done).

### Fixed

- `Button`: an icon-only one (`size="icon"`) shows its spinner in the place of its icon while it is `pending`. The two stood
  side by side.
- `DataTable`: an opened row folds as it closes, in the table and in the cards. It went at once: its closing was written,
  and nothing kept it on the page to play it. It no longer jumps by its padding's height as it opens.

### Upgrading

- `DataTable`: a test that closes a row, then expects what it held to be gone, waits for it (`waitFor`), as for everything
  that leaves.
- `AppShell`: a page that outlines by hand the part its address names no longer needs to. Where a part has a margin of its
  own for a bar that sticks (`scroll-mt-*`), it stops 16 or 24 px lower: take as much off it.
- `SaveBar`: a toast that says "Saved" beside it may go. A test that finds that word finds two.

## [1.9.0] - 2026-12-22

### Added

- `Candle`'s `period` (`{ from, to }`), in `ioiti-ui/candles`: when a bar of no fixed length began and ended (a range bar,
  which lasts as long as the price takes). It is what is read in place of `t`, then a place on the axis alone: in the
  readout, in the table and by a screen reader ("12 Oct, 11:00:00 – 11:00:10"). A marker falls on the bar that ran at its
  moment.
- `CandlestickChart`, `CandlestickChartProps` and `CandleLive` take the type of the application's own bar (a `Candle` by
  default): `details` is given each bar as it came, with what else it carries.
- `candles.noBar` in the catalogue ("No bar", in French "Aucune barre"): the readout's label over a gap.

### Changed

- `CandlestickChart`: its readout keeps each figure's place as wide as its widest, so that nothing moves as the bars are
  read, neither the figures nor the plot under them (on a phone, a line of figures more or fewer moved it by 16 px). Over
  a gap it says "No bar", the figures' places kept; a bar whose volume is not known has a dash. A line with no value at
  the bar read keeps its name and its swatch, its value left blank: beside a dashed swatch, a dash read as another.
- `ContextMeter`: the part read is named beside its figure in the headline ("24k Tools", then "12% · 28% of what is
  used"), where its name began the line of its shares.

### Fixed

- `CandlestickChart` carries the notice its library's licence asks for on the page that shows it, under the plot. 1.9.0-rc.1
  carried the link alone, the logo on the chart, and its docs said that was enough: the licence asks for both.
- `CandlestickChart`: bars of a minute or more that begin within a minute (one every 90 seconds) show their seconds.
- `CandlestickChart`: in its readout, a line's name stands level with its value (it sat a few pixels lower).
- `CandlestickChart`: its crosshair and its readout say the same bar as the view slides or zooms, or a live chart's new
  bar comes. The crosshair stayed on its pixel: with the keys, it marked the bar beside the one they reached, and now goes
  back on that one; under a pointer at rest, the readout kept the bar that was there, and now reads the one come under it.
- `CandlestickChart` with `live`: a bar that moves is read as it is now, under the pointer and by the keys, and so is one
  that closed before the data has it. The data's last bar was read as the data had it; one opened since was said to be no
  bar, the keys passed it over, and it went from the chart when a line, the volume or the look changed. Where the data has
  none yet, the first bar that moves takes the place of "No bars to show.", which stood over it.
- `CandlestickChart`: the bar the keys reached stays the one read when new data gives it another place among the bars;
  gone from them, it is let go.
- `ContextMeter` is as tall whatever part is read. A name too long for the headline's line took a second one, and moved
  the rows from under the pointer that read them. A long name is cut in the headline only: its row, where it was cut,
  shows it whole, on as many lines as it takes.

### Upgrading

- An application on 1.9.0-rc.1 that writes Lightweight Charts' notice beside a `CandlestickChart` takes it off: the chart
  carries it.
- An application that gives a whole catalogue of another language (typed `Messages`) adds `candles.noBar`; one that gives
  some words (`MessagesOverride`) has nothing to do.

## [1.9.0-rc.1] - 2026-12-21

### Added

- `ioiti-ui/candles`: an entry of its own, for prices over time, on Lightweight Charts 5 (`lightweight-charts` 5.2.1 and
  later 5), an optional peer that an application installs only if it imports the entry.
- `CandlestickChart` (`Candle`, `CandleGap`, `CandleMarker`, `CandleLine`, `CandleLinePoint`, `CandlePane`, `CandleRange`,
  `CandleLive`, `CandlePicture`), in `ioiti-ui/candles`: a candle a bar, up hollow and down filled, in the design's chart
  colours of the look shown. Its moments are written on the clock of its `timeZone`, the data's, on the axis, in the
  readout and in the table. The bars are sorted and each moment kept once; a bar that cannot be drawn is left out and
  said once in development; a moment with no bar (`{ t }`) is a gap. `volume` along the bottom of the prices; `markers`
  in their tones, at their price where they have one; `lines` over the prices (compared, a trend, a level, a band) and
  a `pane` under them; `live`, the last bars drawn as they move without the page being drawn again; `ranges`, periods
  to choose above it (`range`, `defaultRange`, `onRangeChange`); `view`, `focus`, `pictureRef`, `onRead`, `details`,
  `loading`. The readout says the bar read, else the last: its four prices, its change since the close before, its
  volume, its lines. The plot is one stop of the keyboard: ← and → go from bar to bar, Page Up and Page Down a tenth
  of them, Home and End to the first and last in view, + and − zoom, Escape lets go; each bar reached is said. A table
  out of sight gives screen readers the bars in view, the last hundred at most. The wheel scrolls the page: ⌘ or Ctrl
  with it, or a pinch, zooms.
- The catalogue's words for it, a namespace of their own: `candles.chartName`, `candles.open`, `candles.high`,
  `candles.low`, `candles.close`, `candles.openShort`, `candles.highShort`, `candles.lowShort`, `candles.closeShort`,
  `candles.volume`, `candles.change`, `candles.time`, `candles.lastBar`, `candles.bar`, `candles.noBars`,
  `candles.period`, `candles.unchanged`, `candles.changeSaid`, `candles.barSaid`, `candles.noBarSaid`,
  `candles.keysHint`, `candles.tableCaption`, `candles.tableCapped`, `candles.attribution`; in French too.

### Changed

- The gallery and the guide: `Sparkline` is among the Figures, beside the tiles it draws the trend of
  (`/components/figures/sparkline`, its former address leading there); `CandlestickChart` takes its place among the
  Charts.
- What an application bundles, recorded again on purpose (`test/size-budget.json`): English's words for the candlestick
  chart, in the catalogue a component bundles once it says a word, 0.3 kB gzipped more (`ioiti-ui/react-query` 9.8 kB);
  French's catalogue as much (9.9 kB). `ioiti-ui/candles` weighs 33.8 kB, Lightweight Charts left out: the
  application's own.

### Upgrading

- An application that gives a whole catalogue of another language (typed `Messages`) adds the namespace `candles`; one
  that gives some words (`MessagesOverride`) has nothing to do.
- A price chart drawn on Lightweight Charts by hand may become a `CandlestickChart`: `npm install lightweight-charts`,
  its bars given with their moments as they are and the market's `timeZone`, in place of times shifted by hand.

## [1.8.0] - 2026-12-21

### Added

- `ContextMeter` (`ContextPart`, `ContextThresholds`): how full a model's context window is, and with what. Its parts fill
  one meter and are listed under it, one stop of the keyboard (↑ and ↓, Home and End); the part read is in its headline,
  under the pointer (its row or its segment), reached by the arrows, or pressed to keep it there (Enter or Space; Escape
  lets it go, then is left to a popover around it). Past its `thresholds` (75% and 90% by default) its share is in the tone, a word
  beside it: Filling up, Nearly full, Full. What the parts leave of `used` is a part of its own, Other. `model`,
  `action` (a button that compacts), `formatValue` and `children`, the application's own words. In the AI family, beside
  `PromptComposer`, whose `controls` open it in a `Popover`.
- `Meter`'s `parts` (`MeterPart`): what fills it, part by part, a hair apart: the first four in the compare colours in
  their order, those after them one grey segment. The tone then tints the track alone. A screen reader hears each part
  with its share ("42%: Prompt 6.0%, Tools 12% and Conversation 24%").
- `LineChart`'s `stacked`: its series as bands, each on the one under it, the first at the bottom, from zero: the parts of
  a total over time. A moment missing a value is a gap across the whole stack (`connectGaps` joins across it); the
  tooltip lists the series as drawn, the top one first, then the total, and the table has a column of the totals. A
  dashed series of a stack is drawn as the others, and said once in development.
- The catalogue's words for them: `ai.contextWindow`, `ai.contextOf`, `ai.contextFree`, `ai.contextShareOfUsed`,
  `ai.contextFilling`, `ai.contextNearlyFull`, `ai.contextFull`, `ai.contextParts`, `chart.meterParts`,
  `chart.stackedChartName`; in French too.

### Fixed

- `Meter`: a `ratio` that is no number is drawn empty, its value 0 (a width of `NaN%` before, and no value said).

### Upgrading

- An application that gives a whole catalogue of another language (typed `Messages`) adds the ten words above; one that
  gives some words (`MessagesOverride`) has nothing to do.
- A context window drawn by hand from a `Meter` and a `BarList` may become a `ContextMeter`, its parts largest first and
  its sentences as its children.

## [1.7.0] - 2026-12-21

### Added

- `MATERIALS`: two materials of ink, `sticker` and `print`, a printed sticker's style. Sticker outlines the panels, the
  tiles, what floats and the controls in ink, stands them on a soft relief falling down and to the left, with a
  die-cut edge round the tiles and what floats, on graph paper under the accent's washes; in dark, the paper is a night
  blue and the text cream. Print is its quiet form: hairline outlines, a relief under what floats and under a filled
  control only, no die-cut edge. Both in every accent and both themes; with `golden`, its gold and rose are the
  sticker's own colours. LookPicker and the appearance menu offer them ("Sticker", "Print"; in French "Autocollant",
  "Imprimé"), and the Vite plugin takes them (`ioiti({ material: 'sticker' })`).
- `ink.css` (`ioiti-ui/ink.css`): the two materials, written on `<html>` as `data-material="sticker"` or `"print"`. The
  surfaces marked `glass-bar`, `glass-card`, `glass-tile` and `glass-float` take them as they take glass, an
  application's own surfaces too; `glass-edge` does nothing there. Its tokens: `--ink`, `--ink-paper`, `--ink-grid`,
  `--ink-bar`, `--ink-card`, `--ink-float`, the lines (`--ink-line`, `--ink-panel-line`, `--ink-bar-line`), the
  die-cut edge (`--ink-ring`), the relief (`--ink-relief`) and the shadows made of them (`--ink-card-shadow`,
  `--ink-tile-shadow`, `--ink-float-shadow`, `--ink-control-shadow`, `--ink-fill-shadow`, their pressed forms and
  presses).
- The `inked:` variant, for a control under either material of ink, after its own classes and its `accent:` and
  `glass:` ones: `Button` (but its ghost, link and tones), the sidebar's current page, `Tabs`' indicator,
  `SegmentedControl`'s choice, `Badge` and `StatusBadge`, `AttachmentChip` and `CopyChip` are outlined there, and a
  button sinks into its relief at a press where motion is allowed. A floating `PromptComposer` shows its focus by its
  outline's colour, and `StatCard` takes the tiles' outline, die-cut edge and relief, as the `KpiTile`s beside it.

### Upgrading

- Nothing is required: an application offers the two materials by offering a material (LookPicker, the appearance
  menu), and a surface it draws itself with a glass hook takes them. A control it draws itself with a frame adds
  `inked:border-(color:--ink-line) inked:shadow-(--ink-control-shadow)` after its classes (a filled one
  `inked:border-(color:--ink) inked:shadow-(--ink-fill-shadow)`), or stays as it is.
- A stylesheet that imports ioiti-ui's files one by one in place of `design.css` imports `ink.css` after `glass.css`,
  and declares the variant as `design.css` does.

## [1.6.0] - 2026-12-13

### Added

- `Panel`'s `bar`: a bar beside its title and its description, as beside a `Section`'s in a sheet, in ink or in the
  accent's colour. For the panel a page is about, or for every panel of it.

### Changed

- `Panel`: its title is 18 px (14 before) and its description 14 px (12 before), as a `Section`'s in a sheet; its
  `action` is centred on the title's line.
- `Section` in a sheet or on a page: its title is 18 px (20 before), one size with a `Panel`'s, a dialog's part's and the
  one it has beside an `icon`.
- `Section` and `AnnotatedSection` in a `Panel`: their title is 16 px (14 before) and their description 14 px (12
  before), a step smaller than the panel's. A Section in one of these is 14 px, as it was.

### Upgrading

- Nothing is required: every `Panel` and `Section` draws so. A long title wraps sooner in a narrow column: shorten it, or leave what
  it says to the description. A panel whose title was made larger by hand takes its own classes off, and an
  application's screenshots are taken again.
- A heading written by hand in a `Panel` (`text-sm font-semibold`) is a `Section`, which is 16 px there.

## [1.5.0] - 2026-12-13

### Added

- `Section`'s `icon`: what a part is about, as an icon beside its title (`icon={<ShieldCheck />}`), in a tile that stands
  in the bar's place, in the accent's tint with one. Optional: without it, a part is drawn as before. Give every part of
  a sheet one, or none.
- `AnnotatedSection`: a part whose title, description and `action` stand in a column beside what it holds: groups of
  settings, the parts of a wide sheet. One over the other where there is no room for both (a phone, a narrow sheet), by
  the room there is and not the window's width. Its heading's level and the line between two parts are a `Section`'s,
  which it goes with.

### Fixed

- `Section`: the line between two parts shows in dark under glass, where it was black on near black.

## [1.4.0] - 2026-12-13

### Changed

- `Section`: its title stands out from what it heads. In a sheet it is 20 px (16 before), with a bar beside it and its
  description, in ink or in the accent's colour; the line between two parts has 32 px on each side (24 before), and what
  a part holds is 16 px under its header (12 before). In a dialog, whose own title is smaller, the same at 18 px, 16 px
  on a phone. A Section in another, in a sheet or a dialog, is 16 px (14 before), its description 14 px (12 before),
  without a bar. In a panel, nothing changes.
- `Section`'s `action` is centred on its title's line in a sheet or a dialog, where it stood at its top.

### Upgrading

- Nothing is required: every `Section` in a sheet or a dialog draws so. A sheet that made its titles larger by hand
  takes its own classes off.

## [1.3.0] - 2026-12-13

### Added

- `Section`: a part of a sheet, a dialog or a panel under its title (`title`, `description`, `action`), a line between
  two. In a sheet or a dialog its title is a step above the text it heads (16 px, semibold), where a heading written
  by hand was the size of the text; in a panel, or in another Section, a panel's title's size. Its heading is one level
  under the title of what holds it: an h3 in a sheet, a dialog or a titled panel, an h4 in another Section.

## [1.2.1] - 2026-12-07

### Fixed

- `Matrix`: a cell's figure and its second line (`detail`) stay on one line each. In a frame narrower than the table
  (a phone), a cell was as narrow as its longest word and its second line broke into two or three; a column is now as
  wide as its widest cell, and the frame scrolls sideways as before.

## [1.2.0] - 2026-12-07

### Added

- `Matrix`'s `detail`: a second line under a cell's figure (what it rests on: a count, a share), part of the cell's
  name; a cell with nothing may have one too.
- `Matrix`'s `isCellMuted`: the cells whose figure rests on too little to be set against the others, written in the
  muted colour, never tinted, and left out of what the strongest tint stands for.
- `Matrix`'s `selected` (`MatrixCellRef`, or `null`): the cell chosen by a press, its button said pressed and marked by a bar along its foot;
  a cell that is a link, or does nothing, is the current one of its table.
- `Matrix`'s `marked` takes several marks, as a list.
- `Matrix`'s `cellHint`: what a cell means, in a hint the keyboard reaches too.
- `MatrixAxisValue`'s `header`: what a row's or a column's heading draws in place of its label (a link, a badge), the
  label still what its cells are named by.
- `SheetContent`'s `fullWidthBelow`: the window's width under which a side sheet takes the whole of it (a record that
  needs a phone's whole screen), with no edge to resize it by. Without it, a sheet is 88 % of the window at most, as
  before.

## [1.1.0] - 2026-11-30

### Added

- `QueryState`'s `className`: the classes of the box a query's parts are in. Another display than its own `contents`
  gives it a box of its own (`flex flex-col gap-6`), which a column spaced by its children's margins (`space-y-*`)
  reaches; it is dimmed and said busy as before. Given with the states given by hand, it draws that box around them.
- `useAction`'s `invalidatesOnFailure`: the queries asked again once it failed (a refusal because the data changed
  meanwhile, its newer version read), as `invalidates` takes them, or a function of its error. They are asked after the
  page's own `onError`, and the action is pending until they came.

### Fixed

- `ErrorText` may stand in a paragraph: it is a line of its own drawn as a block `<span>`, as it looked before, and
  `className="inline"` keeps it in its sentence.

## [1.0.0] - 2026-11-30

### Added

- `useAction`'s `invalidates` takes TanStack Query's filters beside keys (`{ queryKey, exact: true }`, `ActionInvalidates`).

### Changed

- `useAction` runs the page's own `onSuccess` first, then asks the queries it changed again, then says it is done: an
  answer the page writes into the cache is there before they are read again, and a dialog it closes closes at once.
  The action is pending until the queries came, as before.

### Upgrading

- An action that wrote its answer into the cache in its `onSuccess` and invalidated it too keeps both: the answer is
  written first now, and the queries read after it.

## [1.0.0-rc.5] - 2026-11-30

### Added

- `QueryState`'s `query`: a query given as it is (TanStack Query's `useQuery`, or anything of its shape: `QueryLike`),
  whose states it reads (waiting, failed, a failed refresh) and whose data it hands to `children` given as a function,
  typed and never undefined. Its earlier answer (`isPlaceholderData`) is dimmed and said busy while the next comes,
  and nothing in it is drawn again. A failure has "Try again" where the query can be asked again (`refetch`).
- `QueryState`'s `queries`: several shown as one, waiting until each has its data, failed when any failed; their data
  handed on as a tuple, in their order, each with its own type (`QueriesOf`).
- `QueryState`'s `empty`: what is shown when the data holds nothing (an empty list, or what `isEmpty` says).
- `IoitiProvider`'s `describeError`: how an error is said to a person, once for the application (a sentence for a
  refusal it knows); `QueryState`, `ErrorText` and `ConfirmAction` say it so, else the error's own message.
  `useDescribeError()` gives it to an application's own markup.
- `ErrorText`'s `error`: an action's error as it is (a mutation's), or several (the first that is there), shown only
  while there is one.
- `ioiti-ui/react-query`, an entry of its own (TanStack Query 5.90 and later 5, an optional peer): `useAction`,
  TanStack Query's `useMutation` with the same options and the same result, that asks again the queries it changed
  before it is done (`invalidates`), says so in a toast (`success`), and says its failure in a toast unless the page
  draws it (`failure: 'inline'`); `failureTitle`, "Not done" in the provider's language by default.
- `ioiti-ui/react-router`'s `useAddressParam(name, codec)`: a value of the page kept in the address's query, read at
  each render and written back (its default not written), with the link to the page with another value (a tab drawn
  as a link); `useAddressRange()`, a range of days as DateRangeFilter gives it, the last days kept as such
  (`period=30`, the same days again tomorrow), all time, or days of its own; `useAddressTable()`, a data table's
  search, filters, sort, page and size, with `asked`, its search held back while it is typed; `useAddress()`, the one
  writer they share: two changes made in the same moment both land (under RouterRoot, from two hooks too), the part of
  the page shown (`#…`) is kept, and a change takes the address's place in the history unless told to push.
- `param`, how a value is kept in the address (`text`, `oneOf`, `number`, `flag`, `list`, `day`, `range`), and
  `readTableState` / `writeTableState`, a data table's: pure, for another router too.
- `FilterBar`: the controls that govern what is under them, in a row that wraps (tabs, filters, a search), an `end`
  pushed apart that goes under on a phone (a range of days, an export); `align="end"` for fields with a label above;
  `label` makes it a group of that name.
- `Columns`: parts of a page side by side from a breakpoint (`from`: `md`, `lg` by default, `xl`), one under the other
  below it: `halves`, `thirds`, `main-side` and `side-main` (a side of 18rem); at the page's gap, or a panel's
  (`density="compact"`).
- `useEventStream(url, handlers, { onReconnect })`: a server's events (EventSource), each named event handed its
  data parsed (one that is no JSON passed over), `connected` while the stream is there, and `onReconnect` once it is
  there again after a cut, to read again what was missed. Opened once for an address, closed as the component goes.
- The doctor's drift `filter-bar` (a bar of controls in a FilterBar's classes) and `columns` (parts side by side in
  Columns'), which `--fix` writes as the components, no class moving; its advice `page-stack` (a page standing itself
  in the column the shell gives).
- The doctor's advice `query-props` (a query's states given to `QueryState` one by one), `dimmed-by-hand` (an earlier
  answer dimmed by hand) and `error-by-hand` (an action's error drawn by hand).

- The gallery's patterns of a list (its controls and its page in the address, a table the server pages), a record
  (at its address, its 404, an action confirmed), a board (panels each with its own query, one failing) and a tool,
  beside the dashboard and the settings; and its page "Data and the address". The six are in the guide
  (`dist/guide/patterns/`), and its block says which to read for a page of each shape.

### Changed

- The starter template fetches through TanStack Query, from a made-up server to replace (`src/api.ts`): Items is a
  list the server pages, its search, sort and page in the address; an item at `/items/:id` is a record with an action.
- What an application bundles, recorded again on purpose (`test/size-budget.json`): ioiti-ui whole 204 kB gzipped (a
  query given to QueryState, the address, FilterBar, Columns, useEventStream), its router's entry 54.6 kB, the template
  223 kB (TanStack Query, and a data table in place of a table).
- `ConfirmAction`'s `error` takes the action's error as it is (`unknown`), said as `describeError` says it; words of
  the page's own are said as they are, as before.
- `QueryState`'s `isPending` and `hasData` may be left out where a `query` is given.

### Fixed

- `QueryState`'s examples showed its skeleton where they meant its failure (they said the data still pending).

### Upgrading

- An application made from the template before keeps its pages as they are; `templates/app/src/api.ts`,
  `src/Queries.tsx` and the two pages show what fetching through TanStack Query adds.
- Nothing is required: `QueryState` given its states by hand, `ConfirmAction` given words and `ErrorText` given
  children draw as before.
- To let the package read a query: `<QueryState query={orders}>{(rows) => …}</QueryState>` in place of `isPending`,
  `error`, `hasData` and the `{data && …}` inside; the `opacity-60` written around an earlier answer goes
  (`npx ioiti-ui doctor` points at both). An action's error: `<ErrorText error={save.error} />`, and
  `error={save.error}` to `ConfirmAction`, with the sentences an application wrote at each page given once to
  `IoitiProvider`'s `describeError`.

## [1.0.0-rc.4] - 2026-11-29

### Added

- `DataTable`, `AdvancedDataTable`: `total`, where `data` holds only some of the rows there are: the table says what
  it holds of how many under its rows ("2,000 of 5,431 are loaded."), then `totalNote`, the page's own words, and a
  "Load more" button where `onLoadMore` is given (`loadingMore` while they come). It searches, sorts and pages over
  what it holds, as before.
- `DataTable`, `AdvancedDataTable`: `paging="server"`, for a list the server pages: `data` is one page as it came,
  shown as it is; `total` is what its search and filters leave; `filterCounts` gives the rows each option of a filter
  would leave. The page fetches by the `state` it holds and is told of each change by `onStateChange`.
- `DataTableState`'s `pageSize`: the size of a page is among what the reader chose, held by the page with the search,
  the filters, the sort and the page, and told with its first page in one change.
- `DataTable`, `AdvancedDataTable`: `refreshing`, rows that stay, dimmed and said busy, while others come (`loading`
  is for no rows yet).
- `useDataTable()` gives `paging`, `partial`, `countsOptions` and `refreshing` to a part drawn in a table.
- `Table`'s `density="tight"`: the sizes of `regular` in rows half as tall, a line above each, for a long list of
  figures a page folds away.
- `TableFoot`: a table's totals, under a full line and in a weight that sets them apart.
- `Table`'s `maxHeight`: a frame no taller than that, its rows scrolling under headings that stay in sight, on the
  colour of the panel they are in. A stop of the keyboard while it scrolls.
- `ShowMore`: under a list or a table that is cut short, how many are shown of how many, and a button for the others
  (`onShowAll`, `onShowFewer`); the page's own words as its children.
- `Matrix`: values by two dimensions, read exactly: a table whose every cell holds its figure, tinted by its sign and
  its size (`scale="signed"`) or from the least to the most (`"unsigned"`). A cell is a button (`onCellPress`) or a link
  (`cellHref`) where it does or leads to something, named by its figure, its row and its column; `marked` sets one
  apart with a ring and a word a screen reader hears.
- `useChartColours()`, `readChartColours()`: the design's colours for a chart drawn on a canvas (a price chart of
  another library), as values a canvas takes: the text, the grid and the axes, the series (the accent's), what rose and
  what fell, the four compare colours, the gain and loss ramps, the tones. The hook gives them again when the theme,
  the accent or the material changes, for the chart to apply where it stands and keep its zoom. `withAlpha(colour,
  alpha)` makes one see-through.
- `npx ioiti-ui doctor`: it tells the `tight` density, by a table's rows and cells; a `<tfoot>` is a `TableFoot`; a
  table that says `text-left` on its head and not on itself is the same table, where that comes to the same. `--fix`
  writes each.

### Fixed

- `DataTable`: a page past the last (rows went, a filter left fewer) shows the last one and tells the page, where it
  showed "No matching records found" over rows that were there.

## [1.0.0-rc.3] - 2026-11-28

### Added

- `npx ioiti-ui guide`: the package's guide for the agents that write an application, written into its `AGENTS.md`
  (or the file named) between two marks: the rules of the design, every component and when it is the one to use, where
  to read more. `--check` fails where the block is missing or another version's, for CI.
- `dist/guide/`: each component's guidelines, its props and its examples (`components/<Name>.md`), and the code of
  every example of the gallery (`examples/`), shipped with the package for an agent to read where the gallery is not.
  Tailwind does not read it.
- The starter template's `AGENTS.md` and `CLAUDE.md`: the application's own rules, then the guide's block, which
  `npm run check` holds to the version installed (`npm run guide`).
- `npx ioiti-ui doctor`: what an application wrote by hand that the package has, read with its own TypeScript and
  changing nothing. Drift, the package's for sure: a `<table>` in the classes of a `Table` (the density that draws it
  named), a grid of tiles in a `KpiGrid`'s, a `title` where a `Hint` says it. Advice, what may be: a `<dl>`, buttons
  pressed one at a time, a colour in a class without its other theme's beside it. `--update-baseline` keeps today's
  drift in `ioiti-doctor.json`, which only shrinks; `--check` fails on drift it does not hold, for CI; `--json`.
  The starter template's `npm run check` runs it (`npm run doctor`).
- `npx ioiti-ui doctor --fix`: a hand-written table in a density's classes written as a `Table`, a grid of tiles in a
  `KpiGrid`'s as a `KpiGrid`, in place and with no class moving: a part keeps as its `className` what the density does
  not give, a frame that only let the table scroll goes. What it leaves by hand it says, with why; `--dry-run` writes
  nothing.

## [1.0.0-rc.2] - 2026-11-25

### Added

- `useShortcut`'s `layer`: the layer a shortcut opens (a drawer, a dialog's content), where its keys are heard while
  it is the dialog open, to close it; every other shortcut waits, as before.
- The starter template's `.github/dependabot.yml`: its actions' next commits and its dependencies' next versions
  (ioiti-ui's next tag among them), proposed each week.

### Fixed

- `Sidebar`: ⌘B (Ctrl+B) closes the drawer it opened on a phone, where every shortcut waited while it was open.
- `ShortcutsDialog`: its keys (`?`) close it, as they open it.
- `ScrollProgressNav`: a part followed takes the focus, as the browser's own jump to it gives it, where the focus stayed
  in the bar and the next Tab went on from there.
- `MultiSelect`: the arrows follow its options as they are drawn, group by group (they followed `options`' order, and
  jumped between groups), and Home and End go to the first and the last. What says it takes no more ("1 choice at
  most…") is no live region drawn with its words: it describes the options it keeps from being chosen, and is said once.
- `NotificationBell`: its list, taller than its panel and holding no control, is a stop of the keyboard, which can scroll
  it.
- The starter template's CI follows the repository's pins of its actions (`scripts/template-actions.mjs`, held by
  `npm run lint`): Dependabot, which reads the workflows of the root alone, moved the repository's and left the
  template's behind.

## [1.0.0-rc.1] - 2026-11-25

### Added

- `docs/stability.md`, 1.0's promise: what is public (each entry's exports and types, the stylesheets, the tokens' names, the classes
  and attributes the docs name, the catalogue's keys) and what is not (the DOM a component draws, the package's own
  modules, the look pixel for pixel); semantic versioning from 1.0, a deprecation living through one minor version at
  least before a major removes it; the peers, the Node and the browsers it runs with.
- `src/codemod/table.ts`, what 1.0 removed: `npx ioiti-ui-codemod` rewrites it in an application, as it rewrites what is
  deprecated.

### Changed

- `ButtonLink`, `TextLink`, `PeekLink` and `StateChip` require `href` again (`ButtonLink` takes `null` for a button with
  nowhere to go).
- `Dialog` and `SheetContent` draw their close button by default (`showCloseButton`, true); `Panel` and `EmptyState`
  are `density="regular"` by default; a toast is `neutral` by default.
- The list of what is deprecated (`src/lib/deprecations.ts`) is empty, its means kept for what a minor version
  deprecates: a warning once in development, a component's former name (`renamed()`).
- **What an application bundles shrinks by 0.2 kB gzipped** (the template 197.5 kB, React and the rest with it); the
  whole package by 2.1 kB (198.2 kB), its former names gone.

### Removed

Each name with what replaces it; the codemod rewrites them.

- **0.29.0's words in English**: `HEALTH_STATUS_LABEL`, `DEFAULT_HOME` and `PAGE_NOT_FOUND` (the catalogue's,
  `useMessages()`), `ACCENT_LABEL`, `MATERIAL_LABEL` and `themeLabel` (`accentName`, `materialName`,
  `themeButtonLabel`, given the catalogue's words).
- **0.30.0's props**: `onValueChange` (`onChange`: `Combobox`, `PromptComposer`); `activeTab` and `defaultTab`
  (`value`, `defaultValue`: `Tabs`); `defaultOpen` (`defaultValue`: `Accordion`); `isOpen` (`open`:
  `NotificationBell`); `ariaLabel` (`aria-label`: the sliders and the charts); `isLoading` (`loading`: `DataTable`,
  `AdvancedDataTable`, `TimeRangePicker`; `pending`: `Button`); `saving` and `busy` (`pending`: `SaveBar`,
  `PromptComposer`, `AttachmentChip`); `hideCloseButton` (`showCloseButton={false}`: `Dialog`) and `showClose`
  (`showCloseButton`: `SheetContent`); `to` (`href`: `ButtonLink`, `TextLink`, `PeekLink`, `StateChip`); `dense` and
  `compact` (`density="compact"`: `Panel`, `EmptyState`); `variant` (`tone`: the toasts, `useToast()`'s message,
  `DragToConfirm`); `tone` (`colorBy`: `BarChart`).
- **0.30.0's values**: a meter's `positive` and `negative` (`success`, `danger`: `ProgressBar`, `BarList`, `Meter`,
  a slider's levels, a chart's references); `negative` (`danger`: `KpiTile`, a sidebar badge's `badgeTone`);
  `destructive` (`danger`: `Button`'s and `ButtonLink`'s `variant`); `variant="compact"` (`density="compact"`:
  `FileUpload`).
- **0.30.0's types**: `Tone` (`SignTone`); `VelocityToastVariant`, `UndoToastVariant` and `DragConfirmVariant`
  (`StatusTone`).
- **0.31.0's former names**: `SettleModal` and `SettleModalProps` (`Dialog`); `Flysheet`, `FlysheetBody`,
  `FlysheetClose`, `FlysheetContent`, `FlysheetDescription`, `FlysheetFooter`, `FlysheetHeader`, `FlysheetTitle`,
  `FlysheetTrigger`, `FlysheetProps`, `FlysheetContentProps`, `FlysheetCloseReason`, `FlysheetPadding`, `FlysheetSide`,
  `FlysheetSize` and `FlysheetType` (`Sheet`…); `SpringSelect`, `SpringSelectProps` and `SpringSelectOption`
  (`SelectMenu`…); `VelocityToast`, `VelocityToastProps`, `VelocityToastPosition` and `VelocityToastAction` (`Toast`…,
  `ToastAction`); `SmoothAccordion` and `SmoothAccordionProps` (`Accordion`); `DirectionalTooltip` and
  `DirectionalTooltipProps` (`Tooltip`); `AnimatedTabs` and `AnimatedTabsProps` (`Tabs`); `AnimatedFileUpload` and
  `AnimatedFileUploadProps` (`FileUpload`); `AirportMatrixClock`, `AirportMatrixClockProps` and `AirportMatrixCity`
  (`WorldClock`…); `SmartComparison` and `SmartComparisonProps` (`ComparisonTable`); `DynamicIsland`,
  `DynamicIslandProps` and `DynamicIslandState` (`StatusIsland`…).
- **`StretchSwitch` and `StretchSwitchProps`**: `Switch`, which takes the same props; its page in the gallery leads to
  Switch's.
- `SegmentedControl`'s `labelledBy`: `aria-labelledby`.

### Upgrading

- **The codemod first**: `npx ioiti-ui-codemod --dry-run`, then `npx ioiti-ui-codemod` (src/ by default), then what it
  says is left, by hand (a spread, a value computed, the words of 0.29.0). An application on 0.31.0 or 0.32.0 that says
  nothing in development (no warning of a deprecated name) has nothing left for it to do.
- A link of `ButtonLink`, `TextLink`, `PeekLink` or `StateChip` given neither `href` nor `to` gets a type error: give it
  `href`.

## [0.32.0] - 2026-11-25

### Added

- The gallery, a reference: a family's page links its code at the tag of its version ("Its source"), says the version
  it shipped in ("Since 0.12.0", from `gallery/src/since.json`, which `scripts/since.mjs` writes at each release), marks
  it New (not shipped yet) or Deprecated, names its former names, and folds its deprecated props under "2 deprecated
  props".
- The gallery's Changelog page (`/changelog`): the versions written in sections (0.24.0 on), each a link to its GitHub
  Release; the notes before them on GitHub.
- `## Accessibility` in the guidelines of 54 families: what a screen reader hears, and for 47 a table of each key and
  what it does; a sentence for those of native buttons and links. The catalogue's test holds them.
- "Which one?" on 11 categories' pages: the families that answer one need in different ways, and when to use each.
- The design system's cards for `Sidebar`, `TopBarTrail`, `StateSummary`, `Form`, `Input`, `Textarea`, `Select`,
  `Combobox`, `RadioGroup`, `Calendar`, `Meter`, `AnimatedNumber`, `EmptyText` and `ErrorState`;
  `design-system/no-card.json` says why six have none. `check-docs` holds both.
- The starter template, a product: its tests (Vitest, its pages through its router, a page that fails inside the
  shell), its lint (oxlint), a `check` script (lint, types, tests, build), CI (`.github/workflows/ci.yml`), `engines`
  (Node ≥ 22.12), and the Content-Security-Policy sent by `vite preview`; its README says how an application speaks
  French.
- `check:package` runs the template's lint and tests, and opens its build in Chromium under the policy: nothing refused,
  nothing said wrong, no request elsewhere.

### Changed

- The gallery's guidelines keep their `##` headings (they were left out), and its markdown reads heading levels, tables
  and links.
- The template exports its routes (`routes`, `src/router.tsx`), keeps its shell in `src/Shell.tsx`, and writes its
  figures with `useFormat()` (its budget as en-GB writes it: "€16,000.00").
- A release's check installs the tag into the template, which passes its checks; CI installs Chromium where it checks
  the package.

### Fixed

- `NotificationBell`: "Read all" and "Mark as read", gone once pressed, left the focus on the page's body (the list open,
  Escape heard no more); it goes to the next entry's control, else to the panel.
- `DataTable`: its filter lists are placed as every layer beside its trigger (`useAnchoredLayer`), their Tab and Escape
  their own in a dialog or a sheet (a Tab in one let the dialog take the focus back), keeping the side they opened on as
  their search shortens them. Its search is named ("Search the table", not by its placeholder alone), and its × is named
  ("Clear the search"), a 24 px target that gives the focus back to the search.
- `SplitButton`: its menu's name, written in English in its code, is the catalogue's (`field.moreOptions`); `check-strings`
  finds words written around values in a template.
- `MultiSelect` and `Combobox`: what they say when nothing matches is no row of their list (an empty listbox, described by
  it), and is said once to a screen reader.
- `LogViewer`: its lines are a stop of the keyboard only while they scroll.
- A layer beside its trigger (a menu, a list, the bell's panel) closes on Shift+Tab from itself, as from its first
  control.
- The design system's build (`design-system/build.mjs`), broken since 0.22.0: it copied neither `type.css` nor
  `finish.css`.

### Upgrading

- An application that gives a whole catalogue of another language (typed `Messages`) adds `field.moreOptions`,
  `table.searchTable` and `table.clearSearch`; one that gives some words (`MessagesOverride`) has nothing to do.
- An application made from the template before 0.32.0 takes its checks by copying `.oxlintrc.json`,
  `src/router.test.tsx`, `src/test/setup.ts`, `vite.config.ts`'s `test` and `preview` blocks,
  `.github/workflows/ci.yml` and the scripts of its `package.json`.

## [0.31.0] - 2026-11-25

### Added

- `npx ioiti-ui-codemod`: an application's code given today's names, from the list of what is deprecated
  (`src/lib/deprecations.ts`): an import renamed and its uses, a prop, a value (in the objects a prop is given too, and
  in what `useToast()`'s function is given), read with the application's own TypeScript, its formatting kept. What it
  cannot rewrite for sure (a spread, a value computed, a name with no name in its place) it says, with the file and the
  line; `--dry-run` writes nothing, `--check` fails where anything is left (`docs/conventions.md`, Deprecated).
- `Dialog`, `Sheet` (and `SheetBody`, `SheetClose`, `SheetContent`, `SheetDescription`, `SheetFooter`, `SheetHeader`,
  `SheetTitle`, `SheetTrigger`), `SelectMenu`, `Toast`, `Accordion`, `Tooltip`, `Tabs`, `FileUpload`, `WorldClock`,
  `ComparisonTable`, `StatusIsland`: the components EasyUI named by how they move, named by their roles, with their
  types (`DialogProps`, `SheetProps`, `SelectMenuOption`, `ToastPosition`, `WorldClockCity`, `StatusIslandState`…).
- A control takes what a native one does: `id` and `ref` (on what takes the focus), `name` (what a form sends: its own
  input, else a hidden one; a day as `yyyy-mm-dd`, a range as two values under one name, several values one input
  each), `aria-label`, `aria-labelledby`, `aria-describedby`, `aria-invalid`, and `data-*` beside `className`:
  `NumberInput`, `Combobox`, `MultiSelect`, `SelectMenu`, `Switch`, `RadioGroup`, `Slider`, `RangeSlider`,
  `SegmentedControl`, `DatePicker`, `DateRangePicker`, `OTPInput`, `InlineEdit`, `TimeRangePicker`. Each reads the
  `Field` or the `FormItem` around it: named by its label, described by its description and its error, marked wrong.
- `NumberInputProps`, `AvatarProps`, `ButtonLinkProps`, `TableRowProps`, `RouterLinkProps`… Every component's props type
  is exported by the entry that exports it (95 more), so that an application that wraps a component, or keeps its
  props, can name them; a part that takes an element's attributes takes a named type of them (`TableRowProps` is
  `ComponentProps<'tr'>`).
- The gallery: a family's former names under its title, found by ⌘K and the index; its former address leads to it, its
  examples' anchors kept (`/components/overlays/settle-modal#form`).

### Changed

- `Sheet`, `SpotlightSearch` and `ProductTour` keep the focus as every layer over the page does (`useFocusScope`), their
  own traps gone. A child sheet keeps Tab to itself while it is open (Tab went round it and its parent beside it); a
  sheet without a backdrop holds no page, the focus taken as it opens, its Escape heard from within. The palette's Tab
  and Escape are heard from the page too, Escape closing it wherever the focus is. A tour's card keeps every control in
  reach of Tab (its buttons alone were), gives the focus back unless it went elsewhere meanwhile, and a dialog opened
  over it keeps its keys (its Escape ended the tour too, the arrows moved its steps).
- A `Field`'s label points to the id of the package's control it holds: a group (`RadioGroup`, `SegmentedControl`,
  `RangeSlider`, `TimeRangePicker`, `OTPInput`) is named by it (`aria-labelledby`), the label naming none of its parts.
  A `FormLabel` has an id of its own in a `FormItem`, which names a group or a slider too.
- `NumberInput` sends its number as code writes it (`1234.5`), whatever the locale shows, from a hidden input that takes
  its `name`.
- `Slider`, `RangeSlider` and `InlineEdit`: `label` is optional, a `Field`'s label naming them.
- A deprecation of 0.30.0 names the component of today in its warning (`Dialog's hideCloseButton`).
- **What an application bundles grows by 0.8 kB gzipped** (the template 197.7 kB, React and the rest with it): what a
  control sends with a form and reads of its field. The whole package by 2.8 kB (200.3 kB), its former names included.

### Deprecated

Each former name draws its component of today until 1.0, which removes it, and says so once in development; the
codemod rewrites them.

- **Names of roles**: `SettleModal` (`Dialog`); `Flysheet`, `FlysheetBody`, `FlysheetClose`, `FlysheetContent`,
  `FlysheetDescription`, `FlysheetFooter`, `FlysheetHeader`, `FlysheetTitle`, `FlysheetTrigger` (`Sheet`, `SheetBody`…);
  `SpringSelect` (`SelectMenu`); `VelocityToast` (`Toast`); `SmoothAccordion` (`Accordion`); `DirectionalTooltip`
  (`Tooltip`); `AnimatedTabs` (`Tabs`); `AnimatedFileUpload` (`FileUpload`); `AirportMatrixClock` (`WorldClock`);
  `SmartComparison` (`ComparisonTable`); `DynamicIsland` (`StatusIsland`).
- **Their types**: `SettleModalProps`; `FlysheetProps`, `FlysheetContentProps`, `FlysheetCloseReason`,
  `FlysheetPadding`, `FlysheetSide`, `FlysheetSize`, `FlysheetType`; `SpringSelectProps`, `SpringSelectOption`;
  `VelocityToastProps`, `VelocityToastPosition`, `VelocityToastAction` (`ToastAction`, the same); `SmoothAccordionProps`;
  `DirectionalTooltipProps`; `AnimatedTabsProps`; `AnimatedFileUploadProps`; `AirportMatrixClockProps`,
  `AirportMatrixCity`; `SmartComparisonProps`; `DynamicIslandProps`, `DynamicIslandState`: the same names of today.
- `StretchSwitch` and `StretchSwitchProps`: `Switch` and `SwitchProps`, which take the same props, drawn as the design's
  switch.
- `SegmentedControl`'s `labelledBy`: `aria-labelledby`.

### Fixed

- A `Field` around a `RadioGroup` named its first radio by the whole label and checked it at a click on the label;
  around a `SegmentedControl`, its first segment; around a `MultiSelect`, a click on the label pressed its first chip's
  ×.
- `Dialog`, the sidebar's drawer: an input method's Escape, composing a character, closed them.
- `Table`: its JSDoc is its own, where it stood above its classes and an editor showed none.

### Upgrading

- `npx ioiti-ui-codemod --dry-run`, then `npx ioiti-ui-codemod`: the deprecated names rewritten (src/ by default),
  then what it says is left, by hand. Every former name still works until 1.0, and says so in development.
- A server that reads a `NumberInput`'s `name` gets `1234.5` in every locale (it got what the field showed: `1 234,5` in
  French).
- A test that found a `RadioGroup`'s first radio, or a `SegmentedControl`'s first segment, by its `Field`'s label finds
  the group by it.

## [0.30.0] - 2026-11-24

### Added

- `docs/conventions.md`, a page of the gallery's foundations (Conventions): what a prop is called, so that an
  application can guess it. A value is `value`, `defaultValue` and `onChange`; what opens, `open`, `defaultOpen` and
  `onOpenChange`; content not there yet `loading`, an action under way `pending`; `aria-*` as ARIA writes them; `href`;
  `showCloseButton`; `density="compact"`; the heights; the two vocabularies of tones.
- `StatusTone` (`neutral`, `info`, `success`, `warning`, `danger`: a state, a status, the weight of a message or an
  action) and `SignTone` (`positive`, `negative`, `neutral`: which way a figure goes), the package's two vocabularies of
  tones, exported as types.
- The new names of what is deprecated below, each beside its old one: `onChange`, `value` and `defaultValue`, `open`,
  `aria-label`, `loading`, `pending`, `showCloseButton`, `href`, `density="compact"`, a meter's `success` and `danger`,
  the toasts' and `DragToConfirm`'s `tone`, `Button`'s `danger`, `BarChart`'s `colorBy`.
- State held by the page or by the component, as every control and every layer: `SmoothAccordion`'s `value` and
  `onChange` (the ids of the items open); `PromptComposer`'s `defaultValue` (its own text, `value` then optional);
  `OTPInput`'s `defaultValue`; `defaultOpen` on `NotificationBell`, `DropdownMenu` and `ShortcutsDialog`; `defaultOpen`
  and `onOpenChange` on `SettleModal`, `ConfirmAction` and `ProductTour`, whose `open` and `onClose` are then optional
  (ProductTour's `onOpenChange` tells why it ended, `{ reason }`).
- `ButtonLink`'s `pending`: a link that started an action under way, a spinner in place of its icon, followed no more
  meanwhile.
- `info`, a tone of `Badge` (drawn as Alert's) and of a state (`StateTone`: `StateSummary` ranks it between neutral and
  success, and says it once opened, as a neutral one).
- A deprecated name or value given says so once in development, with what replaces it; a production build keeps none of
  it (`check:package` holds it). The gallery's props tables mark a deprecated prop.

### Changed

- `AnimatedTabs`: a default (`defaultValue`) is the tab shown first only. EasyUI's showed `defaultTab` again whenever it
  changed.
- `PromptComposer`, holding its own text (`defaultValue`, no `value`), empties it once sent and tells `onChange('')`.
- `OTPInput`, held by the page, shows its `value` as it is drawn, where an effect copied it a render later.
- Every component that holds a value or an open state does it through one hook (`useControllableState`): one turned
  from held by the page to held by itself starts again from its default.
- `ButtonLink`, `TextLink`, `PeekLink` and `StateChip` take `href` or `to`, neither of them required until 1.0, which
  requires `href` again.
- `BadgeTone` and `AlertTone` are `StatusTone`; `StateTone` is `StatusTone` or `ok`.

### Deprecated

Each old name keeps working until 1.0, which removes it, and says so once in development, with what replaces it
(`docs/conventions.md`; the list: `src/lib/deprecations.ts`).

- **State**: `Combobox`'s and `PromptComposer`'s `onValueChange` (`onChange`), `AnimatedTabs`' `activeTab` and
  `defaultTab` (`value`, `defaultValue`), `SmoothAccordion`'s `defaultOpen` (`defaultValue`), `NotificationBell`'s
  `isOpen` (`open`).
- **Names**: `ariaLabel` (`aria-label`: `Slider`, `RangeSlider`, `LineChart`, `FanChart`, `BarChart`, `DonutChart`,
  `FunnelChart`, `ActivityHeatmap`, `LiveLineChart`); `isLoading` (`loading`: `DataTable`, `AdvancedDataTable`,
  `TimeRangePicker`; `pending`: `Button`); `SaveBar`'s `saving` and the `busy` of `PromptComposer` and `AttachmentChip`
  (`pending`); `SettleModal`'s `hideCloseButton` (`showCloseButton={false}`) and `FlysheetContent`'s `showClose`
  (`showCloseButton`); `to` (`href`: `ButtonLink`, `TextLink`, `PeekLink`, `StateChip`); `Panel`'s `dense`,
  `EmptyState`'s `compact` and `AnimatedFileUpload`'s `variant="compact"` (`density="compact"`).
- **Tones**: a meter's `positive` and `negative` (`success`, `danger`: `ProgressBar`, `BarList`, `Meter`, `Slider`'s
  levels, a chart's references), `KpiTile`'s and the sidebar's badges' `negative` (`danger`), the toasts' `variant`
  (`tone`, `default` being `neutral` and `error` `danger`) and `DragToConfirm`'s (`tone`), `Button`'s `destructive`
  (`danger`), `BarChart`'s `tone` (`colorBy`), the type `Tone` (`SignTone`), and the types `VelocityToastVariant`,
  `UndoToastVariant` and `DragConfirmVariant` (`StatusTone`).

### Fixed

- `NotificationBell`: given `onOpenChange` without `isOpen`, its panel never opened (the callback took the place of its
  own state). The bell holds it now, and tells `onOpenChange`.
- `DragToConfirm`: `success` is drawn in the positive tone on its way too, its fill and its icon, where it looked as the
  default until confirmed.

### Upgrading

- An application changes nothing for now: every old name works, and says in development what replaces it. Before 1.0,
  it gives the new names (`docs/conventions.md`).
- An exhaustive `Record` over `BadgeTone` or `StateTone` takes an `info` entry.
- A `PromptComposer` holding its own text finds it emptied once sent; one given `value` is as it was.
- An `AnimatedTabs` that changed its `defaultTab` to show another tab is given `value` instead.

## [0.29.0] - 2026-11-24

### Added

- **Every word the package says is in its catalogue, French included**: the tables', the selects', the fields', the
  statuses', the shell's and its trail's, the look's, the error and not-found pages', the router's parts', the
  shortcuts', the keys', the code editors' (CodeMirror's own words too: its search, its folds, its diagnostics), the
  answers' and agents', the uploads', the notifications', the search's, the tour's, the toasts' and the dialogs'. An
  application in French reads French everywhere; a word written in a component fails `npm run lint`
  (`scripts/check-strings.mjs`, whose list of words still written is gone, none left).
- **Keys are named in the language** (`Kbd`, the hints): "Shift+Enter" in English, « Maj+Entrée » in French;
  `aria-keyshortcuts` keeps ARIA's English.
- **`accentName`, `materialName` and `themeButtonLabel`**, the look's names and the theme button's words in a language
  (the types `LookWords` and `TrailWords` with them), in place of the constants deprecated below.
- **The gallery's examples are held to French**: each one drawn in French holds no word of English's catalogue
  (`gallery/src/french.test.tsx`), and the browser suite loads every page and runs axe once more with its components in
  French. Its examples write their numbers and moments with `useFormat()`, as an application does.

### Changed

- **`UndoToast` without a `title` says "Done"** (it said "Project archived", one application's words), and says to its
  developer, in development, that it has none.
- **A count of a thousand or more is grouped** as the locale writes numbers, wherever a component counts ("1,234
  changes", "Showing 1–10 of 1,057 records", "1,100 px").
- **`SpotlightSearch` draws Escape as its language names the key**, and `StatusHistory` joins its times as the locale
  lists them (en-US with its serial comma).
- **What an application bundles grows by 5.0 kB gzipped** (the template 196.9 kB, React and the rest with it): every
  component's English words, in the catalogue now. French, where it is imported, 9.1 kB.

### Deprecated

- **`HEALTH_STATUS_LABEL`, `ACCENT_LABEL`, `MATERIAL_LABEL`, `themeLabel`, `DEFAULT_HOME` and `PAGE_NOT_FOUND`**:
  English's words, which no language changes. `useMessages()` says them in the application's (`status.healthOk`…,
  `look`, `shell.home`, `shell.pageNotFound`), `accentName`, `materialName` and `themeButtonLabel` take them, and
  `ioiti-ui/locales/en` gives English's outside React. Removed in 1.0.

### Fixed

- **A count of one is said in the singular**: `NotificationBell`'s "1 unread notification", `SmartComparison`'s "1
  specification", `DependencyTrace`'s "1 connection", `DataTable`'s "Showing 1–1 of 1 record" and a filter's "1 option".
- **⌘K and ⌘B are listed under one "Navigation"** in every language (`SpotlightSearch` and `Sidebar`): `ShortcutsDialog`
  groups shortcuts by their group's words, which were two keys.

### Upgrading

An application changes nothing in English. One that reads the deprecated constants takes the catalogue's words instead
(`useMessages()`), or `accentName`, `materialName` and `themeButtonLabel`: they go in 1.0. Its tests may find an
`UndoToast` given no title by "Done", read a count of one in the singular and a count of a thousand or more grouped.

## [0.28.0] - 2026-11-24

### Added

- **The package speaks the application's language** (`IoitiProvider`'s `locale`, `messages`, `weekStartsOn` and
  `hourCycle`): a locale (a BCP 47 tag; `en-GB` by default, as the package always wrote) writes the numbers, amounts,
  percentages, dates and clock, and starts the weeks; a catalogue (`messages`) says the words, by namespace (the dates',
  the time ranges', the charts', the numbers' and a few more in this version; every component's in 0.29.0), an
  application's own words given over a language's. `weekStartsOn` and `hourCycle` say otherwise than the locale. A
  locale Intl does not know, and a page whose `<html lang>` names another language, are said in development.
- **French**: `ioiti-ui/locales/fr`, every word of the catalogue in French, an entry of its own, which an application
  that does not import it never bundles (`check:package` holds it); `ioiti-ui/locales/en`, English's.
- **`useFormat()`**, the formats in the provider's locale and words, by the names the package exports them in English
  (`formatMoney`, `formatDateTime`…); **`useLocale()`**, its locale, first day of the week and clock; **`useMessages()`**,
  the package's words for an application's own components; **`formattersFor(locale, options)`**, a locale's formats
  outside React; **`mergeMessages(base, …overrides)`**, an application's words over a language's;
  **`parseLocaleNumber(text, locale)`**, a number typed, read as the locale writes it and as people type it. Their
  types: `Formatters`, `FormatOptions`, `Messages`, `MessagesOverride`, `BoundMessages`, `MessageKit`, `PluralForms`,
  `LocaleState`, `WeekDay`, `HourCycle`.
- **`formatTimeRange`'s third parameter** (`{ words, hourCycle, weekStartsOn, now }`): a range's name in another
  language, clock and week; and the type `TimeUnit`.
- **The gallery in French**, at the language choice of its top bar (its components and their formats; its own pages
  stay English), and a page that says how: Foundations, Languages and formats.
- **The words still written in components are listed** (`scripts/check-strings.mjs`, in `npm run lint`): a word written
  anew in a component fails, the list (`scripts/strings-baseline.json`) only shrinks, to nothing in 0.29.0.

### Changed

- **A week starts on the locale's day**, Monday in en-GB, the default: `Calendar`, `DatePicker`, `DateRangePicker` and
  `ActivityHeatmap` started on Sunday, `DateRangeFilter` and `TimeRangePicker` on Monday whatever the locale. Their
  `weekStartsOn` (`weekStart`), and `resolveTimeRange`'s, take any day: a `WeekDay`, `0` Sunday to `6` Saturday (it was
  `0 | 1`, or a `number`).
- **Dates are written in the locale where the browser's was**: `Calendar`, `DatePicker` and `DateRangePicker` without
  `locale`, `RecoveryLedger`'s `Date`s, `PromptComposer`'s counts; `ActivityHeatmap`'s days and months, which were
  en-GB's in every locale.
- **The charts write their numbers as the locale does**, en-GB's by default where they wrote en-US's: a compact tick is
  "1.2k", "3.4m", "1.5bn" (it was "1.2K", "3.4M", "1.5B") on `LineChart`, `FanChart`, `BarChart`, `LiveLineChart` and
  `AnimatedNumber`'s `compact`.
- **`NumberInput` reads what is typed as the locale writes numbers**, and as people type them: "1,500" is 1500 in English
  (it read 1.5), "1,234.5" is 1234.5 (it was no number), a true minus typed is a minus; "1,5" is still 1.5. It shows the
  value back in the locale ("1234,5" in French).
- **`AirportMatrixClock`'s `format` is the provider's clock by default** (12 hours in en-US), and its 12-hour time is
  written as the locale writes it ("07:47 pm" in en-GB, where it was en-US's "PM").
- **`formatMoney`, `formatMoneyCompact` and `formatPercent` write a value that rounds to zero without a sign**, as
  `formatNumber` does ("€0.00", where they wrote "−€0.00"), their sign where the locale puts it, and round as Intl does.
- **A count of a thousand or more is grouped** as the locale writes numbers: "Last 1,500 minutes", "1,000 categories".
- **What an application bundles grows by 4.4 kB gzipped** (the template 191.9 kB, React and the rest with it): English's
  words and a locale's formats. French, where it is imported, 3.3 kB more.

### Fixed

- **A count of one is said in the singular**: `ActivityHeatmap`'s "1 contribution" and "in the last week",
  `RecoveryLedger`'s "1 snapshot", `AirportMatrixClock`'s "1 city", `BarChart`'s "across 1 category", `FunnelChart`'s
  "1 stage" (they said "1 contributions", "1 weeks"…).
- **`FunnelChart` signs a loss once**: a stage larger than the one before it read "−-5.0%", a funnel losing nothing
  "−0.0%".
- **`TimeRangePicker`'s end that names itself shows its moment** (`now/d` showed the raw text), `formatTimeRange` writes
  a day's end at its last minute ("23:59", where `resolveTimeRange` ends it; it said "00:00"), its recent ranges are in
  its locale (en-GB's whatever it was given), and its weeks are rounded on the day its calendar starts them.
- **`ActivityHeatmap`'s negative numbers have a true minus** (a hyphen); **`AnimatedFileUpload`** shows "—" for a
  progress that is no number ("NaN%"); **`AnimatedNumber`** writes "∞" ("Infinity") and a number of 21 digits in full.
- **`AirportMatrixClock`'s board draws a letter with an accent as its letter** (Montréal, Zürich): it drew a blank.
- **The screenshots of the gallery's pages leave its version out** (`e2e/visual.spec.ts`, masked): a release changes
  it, which failed them on `main` from 0.27.0's, and held the gallery's publication back.

### Upgrading

An application that speaks English changes nothing, but to keep its calendars' weeks on Sunday: `weekStartsOn={0}` on
`IoitiProvider` (or on a calendar). `resolveTimeRange`'s `weekStartsOn` is a `WeekDay`: a `number` given to it is typed
`as WeekDay`. To speak French: `import { fr } from 'ioiti-ui/locales/fr'`, `<IoitiProvider locale="fr-FR" messages={fr}>`
and `<html lang="fr">`; its own components take `useFormat()` where they imported `formatMoney` and its kin. Its tests
may:

- find a calendar's weeks starting on Monday, a chart's compact ticks in en-GB ("1.2k");
- type "1,500" into a `NumberInput` for 1500;
- read a count of one in the singular, a 12-hour `AirportMatrixClock` in en-GB's "pm", a `now/d` end at "23:59".

## [0.27.0] - 2026-11-24

### Added

- **The gallery in real browsers** (`npm run e2e`, Playwright, `e2e/`): every page loads and says nothing wrong, no
  error in its console, no request that fails or goes to another origin; axe reads each page with its stylesheets, in
  light and dark (a text's contrast, a region that scrolls, a control's words in its name); the keyboard's journeys
  (the skip link, ⌘K's search, the selects, a menu and its sub-menu, a date picker's days, the sliders, a real drag of
  `DragToConfirm`, a dialog, a sheet and a phone's drawer, a hint, a table's lists); motion, and what reduced motion
  keeps still. CI runs them in Chromium, and a set in Firefox and WebKit (`npm run e2e:smoke`), the browsers the
  README names.
- **What the design looks like, held to the pixel** (`npm run e2e:visual`): the first example of every family in light
  and dark, and five pages (Themes, Colours, a dashboard, the sign-in, the page not found) in three looks (neutral,
  violet under glass, bloom), compared on Linux by CI, which uploads a picture that moved, to look at.

### Changed

- **What an application bundles grows by 0.5 kB gzipped** (the template 187.5 kB, React and the rest with it): what
  makes a frame that scrolls a stop of the keyboard.

### Fixed

- **`Sidebar`'s Collapse button is named by its own words** (WCAG 2.5.3, label in name): "Collapse sidebar" still, its
  keys (⌘B) drawn for the eye and heard as its shortcut; a name written over its words left out the keys it shows.
- **`AnimatedFileUpload`'s drop zone is named by the words it shows**, its size limit too ("Drop files here or browse
  from your device (up to 25 MB)"): a name written over them left the limit out.
- **`StateSummary` is named with the words it shows** (WCAG 2.5.3): where several states stand out, the gravest one's
  words, then how many of each tone ("State: Payments down (1 to fix, 1 to watch)"); it said how many alone, and a
  person speaking to the computer could not say the words they saw.
- **A disabled `Switch` or `StretchSwitch` keeps its description readable**: its label and its control are at half
  strength, its description, which says why, whole; at half strength with the rest, it was at 2:1.
- **What scrolls and holds no control is reached by the keyboard** (`Table`, the page of `AppShell`, the panels of
  `ResizablePanels`, `FlysheetBody`, `ErrorState`'s details, `AIResponse`'s tables, `AIAgentActivity`'s code,
  `RecoveryLedger`'s changes): while it holds more than it shows, its frame is a stop of the keyboard, whose arrows
  scroll it, a region named by what it holds (a table's frame as the table is); what fits is no stop, nor a frame that
  holds a link, a button or a field, which Tab reaches. Nothing there took the focus, and the keyboard could not
  scroll it (WCAG 2.1.1). `CodeBlock`, such a stop already, is named by its label when it is more than words too (it
  was "Code" then).
- **`CodeEditor` and `DiffEditor` say their text takes the focus** (`tabindex="0"`), a read-only side too: it did,
  which a checker counting tab indexes (axe) did not see in a scroller of long lines.

### Upgrading

An application changes nothing. Its tests may:

- find `StateSummary`'s button, where several states stand out, by the gravest one's words
  (`{ name: /^State: Payments down/ }`), its counts after them;
- find `AnimatedFileUpload`'s drop zone by the words it shows (`{ name: /^Drop files here/ }`), its limit after them;
- meet one stop more in a real browser where a frame scrolls, a `Table`'s, a `region` named as the table (jsdom lays
  nothing out, so nothing scrolls there).

## [0.26.0] - 2026-11-24

### Added

- **`ErrorState`**, what a page or a part of one shows in place of itself when it failed: what went wrong, in words for
  the kind of error (a part of the application that failed to load is reloaded; a server out of reach, tried again), the
  way on (Try again, Reload, home), and in development its details. As a page, it names the trail and the tab and its
  heading takes the focus; `page={false}` for a part, said where the focus is.
- **`ErrorBoundary`**, around a part of a page that may throw as it draws (a chart of data from elsewhere): the part
  shows an `ErrorState` (or its `fallback`), the rest of the page stays; `resetKeys` draws it again once they change.
- **`RouterErrorPage`** (`ioiti-ui/react-router`), a route's `errorElement`: a loader's 404 is the page not found, a
  401 a session to sign in again (`signIn`), a 403 a page the person may not see, anything else an `ErrorState` whose
  Try again runs the route again, the shell's `pending` bar showing meanwhile. On a route under the shell's that holds
  every page, the shell stays around it; `focusOnMount={false}` where a router is drawn in a part of a page.
- **`IoitiProvider`'s `onError`**, told once of every error a page shows in place of itself, with where it was caught:
  the application's error tracker (`useErrorReporter`, the types `ErrorReport` and `ErrorReporter`).
- **`AppShell`'s `pending`**, the next page on its way (`useNavigation().state === 'loading'`): a thin bar under the
  top bar after a moment, nothing for a quick change, and the page said busy to screen readers.
- **`Loader`'s `delay`**: nothing drawn before it (`300` while a page's code arrives), where a spinner would flash.

### Changed

- **A page that throws as it draws no longer takes the application down with it** (`AppShell`): an `ErrorState` shows
  in its place, the sidebar and the top bar kept, and another page clears it; `errorFallback` gives another, `false`
  none (an application's own boundary, or the router's error page, catch it then).
- **The starter template** keeps its shell around a page that fails (`RouterErrorPage` on the route of its pages, and
  on the root), loads `items` the first time it is opened (`lazy`, its code a file of its own), shows the shell's
  `pending`, and reports what fails to `src/errors.ts`.
- **What an application bundles grows by 4.8 kB gzipped** (the template 187.0 kB, React and the rest with it): what
  shows a failed page and keeps the shell. The React Router entry whole by 9.4 kB: its error page draws the page not
  found.

### Upgrading

An application changes nothing; a page that throws shows its error in the shell now. To keep the shell around a page
whose loader fails too, give the router's error page to a route without a path under `RouterAppShell`'s, holding the
pages (`{ errorElement: <RouterErrorPage />, children: [...] }`), and to the root as the last resort; and
`IoitiProvider onError={…}` to report. An application whose own boundary caught the shell's pages keeps it with
`errorFallback={false}`.

## [0.25.0] - 2026-11-24

### Added

- **`SettleModal`'s `aria-label` and `aria-labelledby`**, for a dialog without a `title`: a dialog with no name at all
  says so in the console, once, in development only.
- **`Sidebar`'s `drawerId`**, the id of the drawer a phone shows, for the button that opens it to name
  (`aria-controls`); `AppShell` gives it, and its button says whether the drawer is open (`aria-expanded`).
- **`SpringSelect` takes `id`** (for a `Field`'s `htmlFor`), `aria-label`, `aria-labelledby`, `aria-describedby`,
  `aria-invalid`, and `name` (its value sent with a form, through a hidden input).
- **`Switch` and `StretchSwitch` take `id`, `name`, `value`, `required`, `ref`**, `aria-label`, `aria-labelledby`,
  `aria-describedby` and `aria-invalid`; with a `name`, they are sent with their form while on, as a checkbox is.
- **`SmoothAccordion`'s `headingLevel`** (`2`…`6`): each question in a heading of that level, which a screen reader
  lists with the page's; none by default, drawn the same.
- **`announce(message, politeness)`**, new export (with its type `Politeness`): what an application says to a screen
  reader once something has happened, through the package's live regions, there before its words, politely or at once
  (`'assertive'`); in the dialog that keeps the focus, where a screen reader listens.
- **Held to axe**: every page of the gallery and every layer its examples open, by axe-core in the tests (WCAG 2.2, A
  and AA; `test/a11y.ts`), and the code by the linter's accessibility rules (`jsx-a11y`), EasyUI's copies included.

### Changed

- **What a component says to its developer** (a dialog without a name, more series than a chart compares) is said
  once, in development only: a production build keeps none of its words (`check:package` holds it). A chart of five
  series said it in production too.
- **A control whose `FormItem` says it is wrong is drawn in error** (`Input`, `Select`, `Textarea`): its `error`, or a
  `FormMessage` under it, as under a `Field` with an error.
- **What an application bundles grows by 3.2 kB gzipped** (the whole package 182.6 kB, the template 182.2 kB with React
  and the rest): what keeps the focus, says things to screen readers and ties a field's parts together.
- **`SpringSelect`'s `onChange` is told of a change only** (choosing the value it has says nothing), and a click on its
  label gives it the focus without opening its list, as a select's label does.

### Fixed

- **A phone's drawer keeps the focus** (`AppShell`, `Sidebar`): opened, the focus goes to the page shown in it, Tab stays
  in it, Escape or its new close button closes it, and the focus goes back to the button that opened it. It stayed on
  the page behind the drawer's scrim, which a screen reader was told was out of reach (`aria-modal`).
- **A toast is said as it comes, what went wrong at once** (`useToast`, `UndoToast`, `VelocityToast`): its words go in a
  live region there before them (`ToastProvider` holds two from the start, `status` and `alert`), where a region drawn
  with its words was missed by some screen readers, and an error was said politely.
- **`SettleModal` leaves Escape to what is inside it**: Escape taken by a field or a menu in a dialog no longer closes
  the dialog as well.
- **`SpringSelect` is chosen from the keyboard, and heard as a combobox.** The focus stays on its button, whose keys
  open the list on the value, move in it past what cannot be chosen (the arrows, Home, End, PageUp, PageDown, the first
  letters of an option) and choose (Enter, Space, Tab), Escape closing it without a change; a screen reader hears its
  label, the option the keys are on and its error. Its keys opened the list and chose nothing (the focus never went into
  it), and a panel's overflow cut the list, drawn over the page now.
- **`FormItem` ties its parts together**: `FormLabel` names its control, and a screen reader reads `FormDescription` and
  `FormMessage` with it and hears it invalid while a message is under it. Nothing tied them: a label without `htmlFor`
  named no control, and the item's `error` was written on its `div`.
- **`Switch` and `StretchSwitch` can be named and described from outside**: `aria-label`, `aria-labelledby`, or the
  label, description and error of a `Field` or a `FormItem` around them; a screen reader heard "switch, off" and no
  more. A press on a switch's words inside a `Field` turns it once (the label passed the press on, turning it back).
- **`Combobox` names its search and its list** after its field (its `Field`'s label, `aria-label`, `aria-labelledby`):
  the search had its placeholder alone, the list no name. "No results." is said beside the list, which holds options.
- **`DragToConfirm` says how far it is while it is dragged** ("40%", then the confirmed words), and that it is disabled:
  it kept the value of its last render, 0 through a whole drag.
- **`SmoothAccordion` ties each question to its answer**: the answer is a region named by its question, which says
  what it opens and no longer submits a form it is in.
- **`AirportMatrixClock` is read**: each row's time and city as text ("15:13, Paris"), the region named by its title; it
  read none (names given to spans, which take none) and named the region with every time.
- **`TimeRangePicker` names the panel of an end by its tab** (Absolute, Relative, Now); its own fields keep out of a
  `Field` or a `FormItem` it is in, as `LogViewer`'s search does (they took its id: two elements had it).
- **`Hint` stays while the pointer goes onto it** (WCAG 1.4.13): it waits 120 ms once the pointer has left its control,
  and a press on it leaves it; it closed at once, its words out of reach of the pointer. Escape still hides it.
- **`DonutChart` says its figures once**, in its table for a screen reader and its legend for a keyboard: its
  segments were each named by a label on a path, which takes none.
- **`SmartComparison` is a table a screen reader can walk**: its search, its toggle and the plan switcher above the
  table, a group's toggle in a row of its own, "nothing found" in a cell; they stood loose among its rows (axe:
  critical). What names it names the table.
- **An `IconButton` with a `hint` gets the focus back when a `Popover` it opens closes**: the popover silences its hint
  while open, and the button, drawn without its `Hint` then, was another one once closed: the focus went to the page.
- **`FlysheetTrigger` says it opens a dialog only when the sheet covers the page**: one that pushes the page aside is a
  region beside it, not a popup.
- **CI's job on Node 22.12** builds the package and checks it as an application installs it (`check:package`), and no
  longer runs the tests, whose jsdom needs Node 22.22.2, 24.15 or later: it failed on every run, and held the
  gallery's publication back. `npm run release` and the tests ask for the Node of `.nvmrc` (24) before anything else.

### Upgrading

An application changes nothing in its code. Its tests may:

- find a toast in the region it is said in, `within(screen.getByRole('status')).getByText('Saved')`: the region stays,
  empty, once the toast has left;
- read a `DonutChart`'s figures in its table or its legend, not on its segments (`Shop: 560`);
- find `SmartComparison`'s `role="table"` inside the element its `className` goes to;
- leave out, under a `FormItem` or a `Field`, the ids, `aria-describedby`, `aria-invalid` and `error` they wrote by hand
  (they are kept if given); an `Input`, a `Select` or a `Textarea` with a `FormMessage` under it is drawn in error now;
- expect no `onChange` from a `SpringSelect` given the value it has.

## [0.24.0] - 2026-11-24

### Added

- **A GitHub Release for every tag pushed**: its notes are its section here, the line that installs it and the
  commits since the version before (`scripts/release-notes.mjs`, run by CI's `verify-release`).
- **`CONTRIBUTING.md` and `SECURITY.md`**, and forms for an issue (a bug says its version, its look and its
  browser) and for a pull request (what a change owes: its line here, its examples, its props).
- **The README says** which browsers (Safari 16.4, Chrome and Edge 111, Firefox 128), which Node (22.12 and later,
  to build an application) and how a version changes an API: deprecated first, its old name kept working until
  1.0.
- **What an application bundles, weighed**: `check:package` measures one component alone, each entry whole and the
  template, gzipped, against `test/size-budget.json`; one component that bundles more than a tenth of the package
  fails it (the rest is shaken off).

### Changed

- **This CHANGELOG is in sections** from this version, and what is not released yet is under [Unreleased], which
  `npm run release` names and dates.
- **`npm run release`** releases no version while one the CHANGELOG names before it is no tag on origin, and says
  the command that mends it; `--at <commit>` releases a version whose tag was never made, from the commit that set
  it. It sets the tag the READMEs install with the version, and commits once every check has passed. It runs on
  `main`, with all of origin's, under Node 22.12 or later, and says so before it changes anything elsewhere.
- **CI checks the package on Node 22.12 too**, the oldest `engines` allows, and audits what an application installs
  with it; its actions are pinned to commits, its jobs read-only but the ones that publish.

### Fixed

- **v0.17.0, v0.18.0 and v0.18.1 can be installed**: the CHANGELOG named them, and their tags were never made.
  They are made now, from the commits that set them.
- **The install commands** of the README, the gallery's Getting started and the template's README named v0.3.0:
  they name the version, which `npm run lint` holds them to (`scripts/check-docs.mjs`), as it holds the README's
  counts: 185 components (it said 171), 36 looks (20). Getting started installs `vite` and `@vitejs/plugin-react`
  with Tailwind, as the README does.
- **The template's sidebar** shows the version of its `package.json` under the name; it said v0.1.0 whatever it was.

### Upgrading

An application changes nothing.

## [0.23.2] - 2026-11-24

- **An opened row of a data table is as wide as its frame shows** (`AdvancedDataTable`'s `renderSubComponent`):
  in a table wider than its frame, it took the whole table's width, so what draws itself to its width (a chart)
  ran past the frame's edge and was read by scrolling sideways. It now takes the width the frame shows, measured,
  and stays at the frame's left edge while the table scrolls under it.

## [0.23.1] - 2026-11-23

- **A timeline's line no longer shows through a failed or a warning step** (`InteractiveTimeline`): their nodes'
  tint was over nothing, so the line ran across their icon; it is painted over the surface now, as the other
  nodes are.

## [0.23.0] - 2026-11-19

- **`StateSummary`, the states not to miss in one control of the top bar** (`topBarChips`): the gravest one's words
  and icon in its tone, "+N" for the others (its icon and how many under 1280px), a dot while all is well. Opened
  (a `Popover`), every state, the gravest first and the quiet ones after, each a link to where it is dealt with,
  and a `footer`. Its tones go from `danger`, `warning` and `success`, which stand out, to `neutral` (to know,
  asking nothing: grey, in its words) and `ok`. New exports: `StateSummary`, `gravestTone`, the types `StateItem`
  and `StateTone`.
- **The sidebar says the badges it hides.** In the rail, a badge is a dot on its entry's icon in its tone (its
  pages' gravest for an entry with pages under it), its words in the entry's name and tip; it showed none. A folded
  section's dot is in the gravest tone among its entries' badges and their pages' (grey, and for its entries' own
  only, before). What a screen reader hears after them says the tone (", with a warning", ", with something
  wrong"; ", with counts" for a count).
- **The rail as the reader left it**: `collapsedStorageKey` (`AppShell`, `Sidebar`) keeps the choice in the browser,
  under the application's key, and every page opens the sidebar so; `defaultCollapsed` until one is kept.
- **A badge is said apart from its entry's name**: "Orders, 38" for a screen reader, where it heard "Orders38" (the
  sidebar, its pages under an entry, the rail's menu beside an entry).
- **A change of look in a window the browser does not paint leaves no uncaught error.** Skipped before its first
  frame (`changeLook`, 300 ms), a view transition rejects its `ready`, which nothing read: every change of the theme,
  the accent or the material there logged "Uncaught (in promise) AbortError: Transition was skipped". It is read now.

## [0.22.0] - 2026-11-17

- **Text by its role, read at 14 px.** What a user reads or acts on is body-size (`text-sm`, 14 px) where it was
  12 px or less: the options of `SpringSelect`, `SplitButton` (sm), `AdvancedDataTable`'s filters and columns, the
  rows of `DataTable` and its card view, a toast's title and action (`ToastProvider`, `UndoToast`), a notification's
  words and the bell's error, `SpotlightSearch`'s error, the labels of a radio, a switch, `StretchSwitch` and
  `DrawCheckbox`, a timeline's items, `RecoveryLedger`'s entries, `SmartComparison`'s rows, the tabs of `AnimatedTabs`
  and `ScrollProgressNav` on a phone, `PeekCard`'s body, `DynamicIsland`'s pill, `AIResponse`'s answer (from 14.5 px),
  its sources and tools, `AIAgentActivity`'s steps on a phone, the sidebar's sub-entries (from 13 px), LookPicker's
  choices. A button `sm` is 14 px (`Button`, `SegmentedControl`, `CopyButton`, `SplitButton`); `xs`, inline in a
  row, stays 12 px.
- **What is typed in a field is 16 px on a phone, 14 px from 640 px** (`text-base sm:text-sm`), where it was 12 px:
  `Input` and its units, `Textarea`, `Select`, `NumberInput`, `MultiSelect`, `SpringSelect`, `TimeRangePicker`'s
  time, `DataTable`'s searches and its rows per page, `SmartComparison`'s search. A field under 16 px made a phone
  zoom the page in when it took the focus. A field's units (`prefix`, `suffix`) are measured again whenever their
  size changes: measured once, the text ran a few pixels under the unit when the web font arrived late.
- **`Table` reads at 14 px by default**: a new density, `regular` (the default), has its rows in body-size text under
  a 12 px head, apart by a line. `compact`, as before (12 px throughout), is now asked for: `density="compact"` for a
  screen of data. `TableDensity` is `'regular' | 'compact' | 'dense'`.
- **Nothing under 11 px.** A count, a key, a chart's tick or label, an avatar's initials are 11 px where they were 9
  to 10.5 px (`Avatar` xs and sm, `NotificationBell`'s count, `LineChart`'s and `FanChart`'s reference labels,
  `ActivityHeatmap`, `AirportMatrixClock`, `DependencyTrace`, `AnimatedTabs`' counts); captions, timestamps and
  descriptions that were 10 or 11 px are 12 px. Sizes off the scale are on it: 11.5 and 12.5 px are 12 px, 13 px
  outside code is 14 px, `NotFoundState`'s words 16 px; code (`CodeBlock`, `LogViewer`, the code editors) is 13 px
  (from 12.5 px). `check-source` refuses a size written by hand under 11 px or off the scale.
- **The design's type scale** (`design-system/config.json`, the guide, the gallery's Type page) names the roles:
  `field-value`, `micro` (11 px); `badge` is the 12 px Badge has always had.

- **One recipe per role.** The components agree with each other and with the guide: what floats beside its trigger
  (a popover, a menu, a list of options, the notifications), a tooltip, a dialog, a toast, a menu's row, the scrim and
  the close buttons each take one set of classes (`src/lib/recipes.ts`): one radius, one border, one shadow
  (`shadow-elevated`), one scrim. Nothing in the page has a shadow (RequestStatus, AIResponse, AirportMatrixClock,
  SmartComparison's chosen plan and the timeline's and ledger's rows had one). Radii follow the size of what they round.
- **Colours by token, everywhere.** The copies' hex values, palette steps and `rgba()` are the design's tokens by role:
  one grey for a caption in every component (there were ten spellings and six greys), the design's `surface` for their
  cards and fields in dark (`#141414`, `#0E0E0E` before), one line. The tones are the design's: danger is the negative red
  in Button, SplitButton, Badge, Alert, StateChip, DragToConfirm and the data table (rose before, at 3.7:1 in the data
  table); a soft tone keeps its word at 4.5:1 on a hovered row. A field shows its focus with a darker border in every
  field (`fieldBorder()`).
- **Disabled is 50 %** in every component (Button and the form's fields were 30 %, others 25, 40 or 60 %). Everything
  that acts shows the pointer; a button or an icon button gives a little when pressed (LookPicker had no press, the
  data table's buttons another), a row never moves.
- **Motion on the tokens.** No spring or curve written by hand: Badge's, Breadcrumb's, Stepper's, DynamicIsland's,
  the data table's and StatCard's springs are the design's, and the charts' bounces are gone (nothing overshoots). `transition-all` is gone (a field animated its font size across 640 px). The EasyUI copies
  follow IoitiProvider's `reducedMotion` (they followed the system only); DependencyTrace's pulse stops with it.
- **The design's fonts everywhere.** Badge and StatusBadge, DataTable, AIAgentActivity and the code editors read
  `var(--font-sans)` / `var(--font-mono)`, which EasyUI's `tokens.css` names after faces the package does not register:
  they were drawn in a system font. Ids, keys, code and logs are set without ligatures or tracking (`type.css`, new:
  `->` stays two characters).
- **Finish.** Titles balanced over their lines, descriptions without a lone last word; a title semibold, a toast's
  medium; no uppercase labels (sentence case: SmartComparison, InteractiveTimeline, AnimatedFileUpload, AirportMatrixClock,
  whose default title is "World clock"); figures that change in digits of one width (charts' readings,
  RelativeTime, counts); a true minus in `formatNumber`, AnimatedNumber and the charts; "…" and ’ in what is shown
  ("Search…", "Loading…", "Couldn’t copy"); a toast's words wrap to two lines instead of being cut; AttachmentChip cuts
  a long name in its middle, keeping its extension; icons one size per role, at lucide's stroke (AIResponse's own
  icons are lucide's); a busy Button's spinner as large as its icon. `formatBytes` writes "—" for nothing.
- `check-source` holds it: no colour, shadow, radius, curve, spring or disabled strength of a component's own, no
  `var(--font-*)`.
- **Nothing that floats is cut by what holds it.** SplitButton's menu and the data table's list of columns are drawn in
  the page's body beside what opened them (`useAnchoredLayer`), following it as the page scrolls; they were cut by a
  table's or a panel's overflow. The list of columns closes on Escape, a Tab out of it or a press elsewhere (nothing
  closed it but its button), the focus back on its button. SplitButton's arrows move the option chosen again (every
  move was undone at once, and Enter chose the first option). SmartComparison says what a feature is in a Hint (on
  hover, focus and tap, read by screen readers) where its own tooltip was hover-only, inside the card.
- **A section's frame, named once** (`SECTION` in the recipes): Panel, the KPI tiles and strip, the sign-in card and the
  copies' cards share it; AirportMatrixClock's ground is a Panel's now.
- **What is selected** is a faint step of the text's colour, the accent's tint where the look has one (it was the
  browser's blue); a scrollbar's track shows what is under it (it was a stripe of `--bg` in dark), and Firefox draws
  thin scrollbars in the design's colours (`finish.css`, new).
- **The 404 keeps EasyUI's illustration** as it was, its frosted glass included (its colours, glows, blur and springs,
  by choice: `check-source` lets it), its words at the type's sizes. Its blur stays in the folder: it was cut by a
  clip-path, which Chrome turns into the box around the folder under a turned parent or one that clips with round
  corners (a card), and the rectangle around the folder was blurred. A mask cuts it now (`not-found-folder.svg`, a file
  beside the stylesheets, named by `finish.css`). ScrollProgressNav's pill has no blur of its own
  (it is opaque, glass under the glass material): beside the 404's drawing, the design blurs a KPI tile and what floats,
  nothing else, and `check-source` refuses any other blur.
- CodeBlock's copy button is centred on the first line again; StretchSwitch's thumb no longer touches the track's edge
  when on (its border was left out of its travel), and Switch's stands as far from either end.

An application's pages show more text at 14 px, and its components agree with each other; an application that wants
its tables small writes `density="compact"`. An application that renders the components outside IoitiProvider no
longer has their motion reduced by the system alone: IoitiProvider (`reducedMotion="user"`, its default) does it.
Nothing else changes for it.

## [0.21.0] - 2026-11-16

- **`FanChart`**, new: what was expected as ranges that widen, and what happened over them. A simulation's or a
  forecast's bands (`bands`, each filled between two keys, widest first), its median dashed and the actual line
  as far as it goes (`lines`), references and marked places, over an x axis that counts (trades, months from
  now: `formatX`, `formatXTick`, `xLabel`) where `LineChart`'s is time. Read by pointer and keys (each line's
  value and each band's range at a place), given to screen readers as a table, its legend showing and hiding a
  line or a band. Types `FanBand`, `FanChartProps`, `FanLine`, `FanMarker`, `FanPoint`, `FanReference`.

## [0.20.3] - 2026-11-16

- **`FlysheetBody` fades out under the header as it scrolls.** What goes under a sheet's header no longer stops at a
  hard line: the body is masked at its top, the fade as tall as it has scrolled, up to 32 px, on any surface (glass
  too). At rest, nothing changes. Its `ref` and `onScroll` are the caller's as before.

An application changes nothing.

## [0.20.2] - 2026-11-16

- **`ScrollProgressNav` marks the parts near the end of a page.** At the end of the page, the part marked is the last
  one begun on the screen: a part the page can't bring to its top (the last ones, when they are short) was never
  marked. A part clicked stays marked while the page goes there, and until the reader scrolls on their own (wheel,
  touch, keys, the scroll bar, *Back to the top*): it was unmarked at once for the part above it.

An application changes nothing.

## [0.20.1] - 2026-11-16

- **`ScrollProgressNav` follows parts whose id is no CSS selector**: one that starts with a digit (a heading's
  anchor, `1-install`) or holds a dot. With a `containerRef`, it looked each part up as `#id`, which threw on every
  scroll; it finds them by their `id` now, as a click on a part already did.

An application changes nothing.

## [0.20.0] - 2026-11-16

- **The menu says a page's tab kept in the query.** An entry's `path` may say values of the query
  (`/ops?tab=history`): it is the page only when the address has them, the others aside. The longest path wins as
  before, then the entry that says more of the query. `AppShell` takes `search`, the address's query
  (`RouterAppShell` gives the router's), as `PageTrailProvider` does; `menuEntry` and `trailFor` take it last. The
  sidebar's link to such an entry keeps its query.
- **An entry at its parent's address is its first page** ("Rules › Library", both `/rules`): it is the page there,
  in whichever order the menu lists them, and the parent leads to it. The trail then says the parent without a
  link (two links to one page); a parent with a page of its own is a link, as before.
- **A deeper page named as the step before it** is that step, said once ("Settings › Users", not "Settings › Users ›
  Users").
- **A section at the foot of the sidebar** (`MenuSection.place: 'footer'`, `SidebarSection.place`): drawn above
  Collapse, without a heading, which the trail does not say either. Its entries are entries as the others: a link,
  the page shown marked, a tip in the rail.
- **`Sidebar`, folded to the rail**: an entry with entries under it shows its pages in a menu beside it, its own page
  first unless one of them is at its address, the page shown marked with a dot, the badges in their tones; the arrows, a letter, Escape and Tab as in
  `DropdownMenu`. No tip while it is open. The entry that holds the page shown keeps the pill (its pages are out of
  sight). In 0.18 and 0.19 it was its link alone.
- **`Sidebar`**: an entry closed on its children shows a dot when one of them has a badge, in the gravest tone among
  them, and says ", with counts", as a folded section does.
- **`DropdownMenu`**: a link may be the page shown (`current`): `aria-current="page"`, its words weightier, in the
  accent where the look has one.

An application changes nothing. One whose pages keep a tab in the query may name the tab in its menu, and give
`search` where it draws `AppShell` without `RouterAppShell`.

## [0.19.0] - 2026-11-16

- **`SpotlightSearch` keeps the focus, and its keys.**
  - The focus stays in it: Tab goes round its own controls (its field, a button of its `footer`), where it went on
    to the page under it. A press on an entry or on a search made before leaves the focus in the field: it went to
    the page, and the keys with it.
  - Its keys are its own. Over a dialog, Escape closes the palette alone (it closed both), and once: `onClose` was
    told twice with `enableGlobalShortcut`. A key that composes a character (an IME's Enter, its Escape) chooses
    and closes nothing.
  - The arrows scroll its list to the entry they choose; they went past the list's end, out of sight. The pointer
    chooses where it moves, not where the list scrolls under it.
  - The entry chosen stays chosen as the entries change (found as they are typed), the first one once it is gone.
  - Its highlight is measured where the list scrolls, and glides with `springSnappy`, as Combobox's
    (`springGentle` took half a second).
  - The focus goes back to what opened it, unless what an entry did took it elsewhere: an entry's `action` runs
    once the palette is closed. The page under it holds still, as under every dialog.
  - A screen reader hears its headings as groups of options, and how many entries are found once typing pauses.
    "No results" and "N more" are said outside the list, and nothing under an empty field without entries (it
    said `No results found for ""`).
  - `onQueryChange` is told as the query changes, and of `''` as the palette opens. EasyUI's effect told it again
    at each render of a caller that wrote the function in place.
- **`SpotlightSearch` finds words whatever their accents, and lists the best first.**
  - "resume" finds "Résumé", "strasse" "Straße", "lefevre" "Lefèvre": case and accents aside, the letters without
    a decomposition written out (ß, æ, œ, ø, ł…).
  - An entry whose title holds the words comes first: the whole title, then its start, then a word in it
    (IconButton). Then an entry found by a keyword, its category, its description; the others in the order given.
    Grouped, the category of the best entry comes first.
  - `limit` keeps the best: in the gallery, "button" listed fifty components that speak of buttons, and Button was
    cut off.
  - The words found are underlined in an entry's title and description (`<mark>`, in the text's own colour).
  - `filter={false}` lists the entries as given, neither filtered nor ranked: what a server found.
  - An entry's `shortcut` may be keys (`'g o'`), drawn as this computer writes them (`Kbd keys`). Its `category`
    is a `string`: EasyUI's type named the categories of its own site.
- **`SpotlightSearch` says what it does with entries found as they are typed**, as `NotificationBell` does with its
  own. `loading`: it says it is searching in place of the list (entries to come, "Searching…" for a screen reader),
  never "No results" before it knows, and keeps the entries shown until new ones come; its search icon turns.
  `error` (`true`: "The search failed.", or your words): in place of the list, or above the last entries found,
  with a Try again for `onRetry`. The gallery's example asks a server as it is typed (`filter={false}`).
- **`SpotlightSearch` remembers the entries chosen**, given a name (`remember`): the five chosen last, kept in this
  browser under the application's key (`<themeStorageKey()>.spotlight.<name>`), are offered first while nothing is
  typed (Recent). One that leads somewhere is kept as it was (it may have been found by a search); one that acts is
  offered while it is among the entries. Shift+Delete forgets the one chosen. Only an entry's id, title, category and
  `href` are kept; they outlive a sign-out, so an application whose browser is shared names who is signed in, and
  removes the key as they sign out. The gallery's palette remembers the pages chosen.
- **`SpotlightSearch`: ⌘↵ (Ctrl ↵ elsewhere)** opens an entry that leads somewhere in another tab, as ⌘ and a click
  do, the palette left open.
- **`SpotlightSearch`: an entry may hold a list of its own** (`items`, with the field's `placeholder` for it):
  chosen, the palette lists them, the entry's title before the field, searched alone. Backspace in the empty field,
  Escape or the title goes back, what was typed above typed again and the entry chosen. It leads nowhere itself.
  `onQueryChange` is told of the entry whose list is shown (`scope`, a second argument), to fill it as it is
  searched. A screen reader hears the entry as one that opens its list, then the list's title and how many it holds.
- **`SpotlightSearch`'s `enableGlobalShortcut` is a `useShortcut`**: ⌘K on an Apple computer, Ctrl K elsewhere (it
  heard both on both), listed by `?` under Navigation as the palette's `label`, waiting while another dialog is
  open. Pressed in the palette, it closes it; in the gallery, the browser's own Ctrl K took it. The gallery's
  palette uses it.

Nothing to change in an application. A palette lists what is typed in another order, the best first. One that
registers ⌘K for its palette (`useShortcut('mod+k', …)`) may pass `enableGlobalShortcut` instead, never both: the
first registered wins. A test that moved the palette's highlight with `mouseenter` moves the pointer (`hover`).

## [0.18.1] - 2026-11-15

- **A change of page in Safari, and in every browser of an iPhone**, showed both pages at full strength over each
  other, then the new one at once. Two causes, both WebKit's:
  - It draws the transition's pictures before their animations reach the screen, and meanwhile draws each as it
    rests: both were shown. The new page's picture now rests hidden, as its animation starts (`motion.css`).
  - From the second change of page on, it drew the page left a second time, as arriving, under the name that
    page's frame had arrived with: each frame had a name of its own. Every frame of a shell now has the shell's
    name (`AppShell`), the frame leaving and the one arriving a pair in one group, one picture each.

  The fade is the same.

## [0.18.0] - 2026-11-15

- **Four accents more, gradients as Bloom's**: `lagoon`, `aurora`, `dusk` and `golden` (Golden hour). Each puts a
  colour of its own on what is chosen, current or primary, on links, the focus ring and one-series charts. Its
  gradient goes on a filled button and the application's mark, under Bloom's grains, with the page's ink on it
  in both themes, and with glass its three washes make the backdrop. Lagoon is a sea (cerulean; periwinkle, sky,
  aqua; sky, aqua and sand behind), Aurora the northern lights (fuchsia; sky, violet, magenta), Dusk the sky
  after sunset (a quiet slate violet; lavender, mauve, peach), Golden hour the light before it (a dusky rose;
  gold, apricot, rose). No mark or text is green, red, amber, orange or teal: those colours are in the gradients
  and washes only. Text holds 4.5:1 on every surface of the 36 looks, on every point of each gradient, the
  grain's strongest speck included; the funnel ramps passed the dataviz validator. `ACCENTS`, `Accent`,
  `ACCENT_LABEL`, the pre-paint script and `ioiti({ accent })` take them. An application changes nothing:
  `ioiti({ accent: 'lagoon' })` makes one its own. `LookPicker`'s panel is a little wider (`w-72`), for "Golden hour".
- **Entries under another** (`MenuEntry.parent`, the `id` of an entry of the same section): the sidebar lists
  them under it, and the trail goes through it, a link ("Home › Work › Orders › Returns"). One level.
- **`Sidebar`**: an entry with children and an `href` is a link to its page, a chevron beside it opening it on its
  children (it was a button that only opened). The entry that is, or holds, the page shown opens at every page
  (it opened at the first only), those the reader opened staying open; in the rail, it is a link alone.
- **`AppShell`**:
  - `hash`, the part of the page the address shows (`#rules`; `RouterAppShell` gives the router's): the page
    scrolls to it once it is there, for a link from another page too, as the browser does for a page it loads.
  - `className`, on the frame, which fills the window (`h-dvh`): `h-full` draws it in a box of a page.
- **A field in error is red in every look, and said to be wrong.** `Input`, `Textarea`, `Select`, `NumberInput` and
  `MultiSelect` drew the error's border over their own, whose `dark:` and `accent:` classes won: no red in dark. One
  border or the other now, in `negative`, with `aria-invalid`; `aria-invalid` given to a field (a `Field` gives it)
  reads as an error. `OTPInput`, `Checkbox`, `Combobox`, `DatePicker` and `DateRangePicker` take `error` too.
- **`Field`** puts its error out of the label (without a description it was part of the control's name), reads it out
  with the control (`aria-describedby`) and marks the control invalid (`aria-invalid`), as its README said it did.
- **Naming**: `RadioGroup` takes `id`, `aria-label`, `aria-labelledby`, `aria-describedby`, and its radios show the
  focus ring (it was hidden); `DatePicker`, `DateRangePicker` and `Combobox` take `id`, `aria-label`,
  `aria-labelledby`, `aria-describedby`. A `Hint`'s words no longer join the name of a control in a label (a
  `NumberInput` in a `Field` was "Seats Decrease Increase").
- **`DatePicker`, `DateRangePicker`, `Combobox`**: their popup is a layer over the page (`document.body`, placed
  beside its field and following it), the focus in it: it was cut by a parent that clips, and a click on the
  calendar's empty space in a `Field` closed it again.
- **`MultiSelect`**: `max`, values at most: past it the others cannot be chosen, and the list says so.
- **`NotFound`**, **`NotFoundState`**, **`NotFoundPage`**: `focusOnMount` (`true`); `false` where it is drawn in a part
  of a page, the focus left where it is.
- **`ScrollProgressNav`** in a box (`containerRef`) scrolls it alone: the page around it jumped. It follows
  IoitiProvider's reduced motion.
- **The data table loading**: rows to come seen in dark and said ("Loading the records"), its paging saying
  "Loading…" and waiting; its view and columns toggles named and hinted as they act.
- **One focus ring, hints not titles, everywhere**: the sidebar, `Breadcrumb`, `Stepper`, `Calendar`, the pickers,
  `Alert`, `DragToConfirm` and `SidebarFooterButton` drew a ring of their own beside the design's;
  `InteractiveTimeline`, `SelectionBasket`, `NotificationBell`, `ScrollProgressNav`, the data table and `NotFound`
  said what a control does in a `title`. `check-source` fails on either now.
- **`AIAgentActivity`**: "Asked" and "Answer" by default (it said "Parameters", "Output Result"), and "N of M done", or
  "Not started" (it said "0 of 0 completed").
- **`Sparkline`** shrinks with a box narrower than it; **`DependencyTrace`** is never wider than its canvas;
  **`LiveLineChart`** with a `domain` says its scale before its first readings. **`AnimatedTabs`** blurs nothing
  (`glass` is `pill`).
- **`AuthLayout`**: `className` (`min-h-full` in a box). **`AppShell`**, **`PageTrailProvider`**: `tabTitle`; a shell
  drawn inside another leaves the browser's tab to the page around it.
- **`ShortcutsDialog`** lists once the same keys registered twice for the same thing (a second sidebar's ⌘B):
  React warned of two rows with one key.
- **The gallery, a page per component**: 119 pages in 16 groups (the frame, page layout, the top bar, actions,
  forms, choices, dates and time, feedback, loading and empty, overlays, navigation, tables and lists, figures,
  charts, code, AI), each with its examples (more of them: states, sizes, errors, empty), the code of each, its
  guidelines (`design-system/components/<Name>/README.md`, 17 new) and its props, read from the types
  (`npm run props`, `gallery/src/props.json`; `npm run lint` fails when it is stale). A group's page shows each of
  its components once; `/components` lists them all, from A to Z. ⌘K finds a component by its name, its parts or
  what it does, and an example. The former pages' addresses, and their parts', lead where their content went.

## [0.17.0] - 2026-11-13

- **The glass material, reviewed.** Its values change on purpose (`src/styles/glass.css`):
  - **What floats is nearly opaque:** `--glass-float` is `rgb(255 255 255 / 0.88)` in light and
    `rgb(22 22 26 / 0.86)` in dark (it was 0.8 and 0.78), so a menu's grey text holds 4.5:1 with black (light)
    or white (dark) right behind it, a new check of the contrast test. A float has **no sheen** for the same
    reason: its light and its reflection took that text under 4.5:1 in their corners. It keeps the accent's
    glow in its shadow.
  - **Its blur is set by two plain numbers,** `--glass-blur-radius` (20px) and `--glass-saturate` (1.5, it
    was 170 %).
  - **The sheen is of a set size:** two corners (520 × 260 px of light, 480 × 320 px of reflection), a wide
    panel lit as a narrow one.
  - **The dark backdrop's third wash** is a violet, `rgb(147 51 160 / 0.2)` (it was close to red).
  - **The backdrop is a layer fixed to the window** (`body::before`), no longer a background fixed to it:
    cheaper to scroll, and drawn by iOS's Safari. Over it lies a faint grain, for every accent
    (`body::after`, an overlay at `--glass-grain-opacity`: 3 % in light, 6 % in dark), so the steps of a dark
    gradient no longer show. The grain is blended once, as it is painted, over a copy of the backdrop
    (`--glass-backdrop`, its layers), not at every frame a page changes. Asked for less transparency, neither
    is drawn.
  - **The bars stay unblurred** (`glass-bar`): they stand on the still backdrop, which a blur barely changes,
    and the browser would blur it again at every frame of a change of page beside them.
  - **New utilities:**
    - `glass-tile`: a figure's tile, frosted (`--glass-frost`) and blurred (`--glass-tile-blur`). In light, it
      is lit from above and has a glow of the accent (`--glass-tile-glow`, an accent's `--brand-tile-glow`)
      from a corner that changes from tile to tile. A dark tile has neither, its grey text kept at 4.5:1.
    - `glass-edge`: an edge lit at its top, fading to the hairline at its bottom.
  - **New tokens:** `--glass-raised` (a box nested in a panel: ink at 2.5 % in light, black at 12 % in dark),
    `--glass-frost`, `--glass-tile-glow`, `--glass-tile-blur`, `--glass-edge-shadow`, `--glass-backdrop`,
    `--glass-grain-opacity`, and `--brand-tile-glow` in each accent.
- **`KpiTile`**:
  - `change`, `goodWhen` and `changeFormat`: the figure's change, signed, in the tone of what it means (down is
    good news for a cost), an arrow its way, read "up 2.5%" by a screen reader.
  - `lead`: two columns wide, its chart beside the figure from a tablet up.
  - `tone` (`warning` or `negative`) with its word, `toneLabel`, which TypeScript requires with it: a faint
    tint, and no glow under glass.
  - Under glass, the tile is `glass-tile` with a lit edge (it was `glass-card`).
  - Types: `KpiTileProps`, `GoodWhen`.
- **`KpiGrid`**: `period` says once, above the row, what the changes are compared with ("Compared with
  yesterday"); a screen reader hears it with the tiles. A lead tile takes a whole row on a phone.
- **`KpiStrip`**, new: secondary figures in one panel, divided by hairlines, fewer columns on a narrower screen
  (`items` take a tile's label, value, hint and change; `title`, `period`, `columns`). Types: `KpiStripItem`,
  `KpiStripProps`.
- **`StatusHistory`**, new: the uptime strip, one block per slot of time coloured by its state, said in words
  for a screen reader ("23 hours up, 1 degraded at 14:00"); `unit`, `summary`, `scale`. Types:
  `StatusHistoryProps`, `StatusHistorySlot`, `StatusHistoryUnit`.
- **`Panel`** has a lit edge under glass; **`PanelInset`**, new, is a box nested in it (`--glass-raised` under
  glass).
- **The menu**: an entry's `badge` can be a state in a word in its tone, `badgeTone` (`warning`, `negative`), on
  `MenuEntry`, `SidebarItem` and `SidebarChild` (the type `SidebarBadgeTone`). The folded sidebar's tip is drawn
  in `document.body`.
- **`LookPicker`**: its choices are a layer in `document.body`, placed under its button. Drawn in the top bar, they
  were under the page wherever the bar was a stacking context (it blurred under glass: the page was drawn over
  them, and their blur saw nothing of it). The focus goes into them, to the accent shown; Escape, a press
  elsewhere or a Tab past their ends close them and give the button the focus again (a Tab went on to what
  followed the button).
- **`SpotlightSearch`** is drawn in `document.body`, as every dialog: opened from the top bar, it was held by the
  bar wherever the bar was a stacking context or the containing block of what is fixed (under glass, the page
  was drawn over it and its scrim covered the bar only).
- **`NotificationBell`**: its panel is a layer in `document.body`, placed under the bell. The focus goes into
  it, and Escape, a press elsewhere or a Tab past its ends closes it and gives the bell the focus again.

Nothing to change in an application. A glass application may see its figures' tiles blur, and menus less
see-through.

## [0.16.0] - 2026-11-12

- **The sidebar's Collapse says its keys as this computer writes them.** Its button drew "⌘B" on every computer;
  it draws `Kbd keys="mod+b"` now: ⌘ B on an Apple computer, Ctrl B elsewhere, and the collapsed sidebar's "Expand"
  hint says them too (`aria-keyshortcuts` on the button). The keys are a `useShortcut`: Ctrl B no longer folds it
  on a Mac, nor ⌘ on another computer, `?` lists them ("Collapse or expand the sidebar", under Navigation), and
  they wait while a dialog is open, as every shortcut does.
- **`SpotlightSearch` can stay open to choose several entries.** `closeOnSelect={false}` keeps it open once an entry
  without an `href` is chosen (the field keeps what was typed, and the focus); `picked` ticks the entries chosen
  already (`aria-checked`, the list `aria-multiselectable`), and choosing one again calls `onSelect` again, to take
  it back; `footer` is a line under the list (what was chosen, how to finish). Its Escape is drawn as every key is
  (`Kbd`), a button that closes it.

## [0.15.0] - 2026-11-11

- **A menu's sections can fold, or go without a heading.** A section of `Menu.sections` is a name, as before, or a
  `MenuSection`: `{ id, title?, foldable? }`. `title: false` draws it without a heading (a menu's everyday pages,
  often); `foldable: true` folds it under its heading, a button with a chevron (`aria-expanded`), until the reader
  unfolds it or opens a page in it. Each reader's choice is kept by the browser (`ioiti-ui.sidebar.folded`; where
  the browser keeps nothing, the sidebar forgets it and works the same). Folded, a dot after its heading says that an
  entry under it has a count. The icon rail is unchanged: every icon, a line between sections. `Sidebar` takes the
  same on its `SidebarSection` (`id`, `foldable`).
- **A trail without sections.** `Menu.trailSections: false` leaves the section out of the top bar's trail:
  "Home › Orders" instead of "Home › Work › Orders", for a menu whose sections only group its entries. A section
  without a heading has no step in the trail either, and a section's `title` names its step.
- `menuSections(menu)`: the sections of a menu, each said in full.

Nothing to change in an application.

## [0.14.1] - 2026-11-09

- **A toast is drawn above an open sheet or dialog.** It shared their layer (`z-50`) and came before them in the
  page, so their scrim covered it: seen dimmed, its action and its Close out of the pointer's reach. A toast's
  frame (`VelocityToast`, `UndoToast`, and so `ToastProvider`'s) is one layer up (`z-[55]`): above the sheets, the
  dialogs, the palette, the drawer and the tour, under the hints (`z-[60]`).
- **The form's `Switch` is named by its label and described by its description** (`aria-labelledby`,
  `aria-describedby`), as `StretchSwitch` is: a screen reader said only "switch, on", and a test could not find it
  by its name (`getByRole('switch', { name })`).

Nothing to change in an application.

## [0.14.0] - 2026-11-06

- **Python in the code editors and code blocks.** `CodeEditor` and `DiffEditor` take `language="python"` (loaded the
  first time it is shown, as the others are), and `CodeBlock` colours it: keywords, decorators, definitions,
  calls, builtins, strings (triple-quoted and prefixed ones too), numbers and comments.
- **`DiffEditor` marks a server's problems and saves on ⌘S**, as `CodeEditor` does: `diagnostics` placed in the
  changed version (again when the view is made again), and `onSave` with that version on ⌘S / Ctrl+S, the browser's
  own save kept from the page.

Nothing to change in an application.

## [0.13.1] - 2026-11-06

- **What `QueryState` shows after its skeleton keeps the page's spacing.** It arrived in a box that has no box of
  its own (`display: contents`): a column's gaps and a grid's cells reached its parts, a `space-y-*` column's
  margins did not, and they touched what came next until the page was opened again from the cache. Its parts are
  now the page's own as they arrive, each fading in as before, then keeping no trace of it.
- **`CodeBlock`'s `wrap` breaks a word longer than the line** (a link, a hash): the code kept the width of its
  longest word, cut at the block's edge.
- **`AlertDescription` is a `div`**: a list, paragraphs or a `Disclosure` may go in it (in a `p`, invalid HTML that
  React reported).

Nothing to change in an application.

## [0.13.0] - 2026-11-05

- **A button's icon is as tall as its words**, at every size (12, 14, 16 and 20 px): an icon without a size of its
  own was drawn at 24 px, twice the words of a small button. An icon given its own `size-*` keeps it.
- **`Button`'s and `ButtonLink`'s `xs` size**, for an action on a line of text or a row of a table (an "Edit"
  beside a value).
- **A button's words are cut short where it is held narrower than them** (a `max-w-*`), with an ellipsis, its
  icons kept whole: a long name pushed the icon after it out of the button.
- **A sheet's title is as large as a page's** (`FlysheetTitle`, `text-2xl`, bold).
- **`Field`'s label stands out**: semibold, in the primary text; its description and its error do not change.
- **`MultiSelect` says it opens a list**, by the arrow a `Combobox` has, its clear button before it.

Nothing to change in an application; an icon sized by hand in a button can lose its class.

## [0.12.0] - 2026-11-05

- **A page moves once as it arrives**: an update of the page after its arrival (a redirect to its first tab, a
  part of it loading) moved the whole page again, a step after the first, two or three times in a row. The
  page's frame is keyed by the page: it leaves and the next one enters, and nothing moves as it updates. A new
  page opens at its top, its frame being new; a page keeps where it was scrolled while it changes in place.
- **`AppShell`'s `pageOf`** (and `RouterAppShell`'s): which page an address shows. Addresses of one page change
  it in place, without the page's motion: its tabs, a record's sheet over its list (`/rules/:id` is `/rules`), a
  redirect to its first tab. Each address is a page of its own by default, as before.
- **`SegmentedControl`'s and `AnimatedTabs`' pill slides only when the choice changes**: a resize (the sheet it
  is in, dragged) had it trail behind its segment with a spring.

Nothing to change in an application; `pageOf` for one whose sheets and tabs have addresses.

## [0.11.1] - 2026-11-05

- **The top bar's shorter trail keeps the names it has room for**: when the whole trail does not fit, its last
  two steps show, the first up to 45% of the room; it took 45% of the two steps' own width, and cut a
  customer's name short beside free space ("Alpha Industrie… › Exceptions").
- **A table wider than its box shows a thin scrollbar**: it had none, and the columns past the edge could not be
  found.
- **The rows per page say the page's size** when it is not one of `pageSizeOptions` (a table given
  `defaultPageSize={25}` said 5, and showed 25).

Nothing to change in an application.

## [0.11.0] - 2026-11-05

- **A toast leads on**: `useToast()`'s message takes an `action`, a link to where its news is dealt with
  (`{ label: 'Open the job', href }`, drawn by the application's link) or a button (`{ label: 'Retry', onClick }`),
  beside its words; using it closes the toast. Such a toast stays 6 s, others waiting or not. A toast's time now
  stops while the keyboard is in it, as under the pointer. `ToastAction` (and `VelocityToastAction`) are exported.
- **`NotificationBell` says what is true before it has a list**: `loading`, rows to come where it said "No
  notifications right now" before anything was read; `error` (`true` for "The notifications could not be read.")
  and `onRetry`, a "Try again", in place of a list it does not have, above the last one read otherwise. `footer`
  still says what the application tells of the list ("The 30 latest are shown.").
- **`Field`'s `description`**: what the value is for, or how to write it, under the control in muted text, read
  out with it (`aria-describedby`, after the control's own). The label alone names the control then, the error
  describing it too.
- **`StateChip`'s `success` tone**, for good news not to miss (approved, merged), still a link to where it goes on.
- **`AnimatedFileUpload`'s `label`**, the name of its file input ("Upload files" on every one), and **`onRemove`**,
  a file taken off the list.
- **`RouterLeaveGuard` lets the browser's Back go once told to leave**: Leave on a Back asked again, and the page
  stayed (a link was not concerned). The guard reset the question at each of its states, the leaving among them.

Nothing to change in an application.

## [0.10.0] - 2026-11-05

- **`PageHeader`'s `name`**: what the trail of the top bar and the browser's tab call the page, where it is deeper
  than its heading says. A tab of a record, or a record of a tab, under the record's own header (a layout's):
  `<PageHeader title="Acme (1024)" name="Exceptions" parents={[{ label: 'Acme (1024)', href: '/customers/1024' }]} />`
  reads "Customers › Acme (1024) › Exceptions", its heading still the customer. Its title by default.
- **A disabled `IconButton` says why** with its `hint`: the hint is carried by a wrapper the keyboard and the
  pointer reach, as `Hint`'s `wrap` does (a disabled button takes neither).
- **The look of the interface in the menu of the account**: `UserMenu`'s `appearance` puts the theme (system,
  light, dark), then a sub-menu of the accent and the material, each choice with its swatch, after the items and
  before signing out. `useAppearanceItems()` gives the same items for a menu of the application's own
  (`DropdownMenu`'s). `ACCENT_LABEL` and `MATERIAL_LABEL`, the words of each accent and material, are exported.
  `LookPicker` and `ThemeToggle` stay, for a top bar that keeps them.
- **`NotificationBell` says a `Date` from now** ("3 min ago", the full date in a hint: `RelativeTime`), where it
  wrote the day alone; a string is still shown as the application wrote it.

Nothing to change in an application.

## [0.9.0] - 2026-11-04

- **`ioiti-ui/code`**, a new entry: code editors on CodeMirror 6, in the design's code colours and surface, every
  colour a token, so that a theme, an accent and a material change them as they change the page. Its packages
  are optional peers: an application that does not import the entry neither installs nor bundles CodeMirror
  (README.md, "Code editors").
  - **`CodeEditor`**: `value` and `onChange`, `language` (`toml`, `yaml`, `json`, `markdown`, `text`, each loaded
    when first shown), `readOnly`, `wrap`, `lineNumbers`, `placeholder`, `minHeight` and `maxHeight`,
    `autoFocus`. `diagnostics` marks a server's parse errors where they are (`{ line, column?, message,
    severity? }`, under the text and in the gutter, the message on hover); `onSave` is called on ⌘S / Ctrl+S.
    Named by `label` for a screen reader; its frame shows the focus as a field's does, and Tab moves on.
  - **`DiffEditor`**: `original` against `modified` (edited unless `readOnly`, each change to `onChange`), side
    by side or in one column (`layout`), long unchanged stretches folded (`collapseUnchanged`), what was
    removed in the loss's tone and what was added in the gain's; its header counts the changes and moves from
    one to the next. `originalLabel`, `modifiedLabel`, `wrap`, `maxHeight`, `actions`.
  - Types: `CodeEditorProps`, `DiffEditorProps`, `CodeDiagnostic`, `CodeEditorLanguage`.
- **`CodeBlock` reads `toml`, `yaml` and `diff`.** A diff's added and removed lines are in the tones of a gain
  and a loss, and marked at their edge. `CodeTokenKind` gains `inserted` and `deleted`: a `Record` over it
  in an application needs the two.
- **`LogViewer`**, new: a process's output as it is written (`lines`, or `text`). Numbered lines, errors and
  warnings in their tones and marked at their edge (`LogLevel`), the newest kept in sight until the reader
  scrolls up (`follow`, "Jump to the end"), a search going from one line found to the next, wrapping, copying,
  downloading (`downloadName`), the earlier lines dropped past `maxLines` and said so (`droppedLines` for those a
  server already dropped). Only the lines in sight are drawn: a hundred thousand lines scroll as a hundred.
- **`DataTable`**: a column whose value is an array (tags) is filtered by any of its values, each option
  counting the rows that have it; a sortable column's header says how it sorts (`aria-sort`); the search, the
  filters, the sort and the page can be held by the page (`state`, `onStateChange`, the type `DataTableState`),
  for an address that keeps them.

Nothing to change in an application, but a `Record<CodeTokenKind, …>` of its own.

## [0.8.0] - 2026-11-04

- **A link to an address the server answers** (`reloadDocument`, on `ButtonLink`, `TextLink` and a `DropdownMenu`'s
  link): a plain `<a>`, its page loaded from the server, never the application's link, whose router would look for
  the address among its own pages: a sign-in through an identity provider, a sign-out, a file. The address is
  followed as it is written, without the router's base path.
- **`AuthLayout` takes the application's mark, a notice and a footer.** `logo` stands above the heading in place of
  the tile and its icon; `notice` above the form, for what the last attempt came to (an `Alert`: a Gitea account the
  application does not know); `footer` at the card's foot, under a line, for help ("Need an account? Ask an
  administrator."). Without them, it is as it was.
- **`SignInProviders`**, new, and its type `SignInProvider`: single sign-on beside the form of a password. A button
  the whole width for each identity provider (`id`, `label`, `href`, `icon`, `disabled`, `hint`), a plain link to the
  server's address that sends the browser on to it; the providers before the form or after it (`placement`), a line
  saying "or" between them (`divider`), the list named "Single sign-on" for screen readers (`label`). The one chosen
  is busy and the others are disabled while the browser leaves (`pending`, `onPendingChange`: any other id, the
  form's while it is sent, disables them all); back from the browser's history, they are as they were.
- **`UserMenu`**, new: who is signed in, at the end of the top bar (`topBarEnd`). Their avatar (`avatarSrc`, or their
  initials) and their name, a second line under it (`detail`: a role), the avatar alone below 640 px, the name still
  the button's for a screen reader. It opens the menu of their account, `DropdownMenu`'s, with the items given
  (`items`) and signing out last: an action (`onSignOut`), or an address the server answers (`signOutHref`). Its
  words are the application's (`label`, `signOutLabel`).
- **`EmptyState`**, new: what a page, a panel or a table says when it has nothing to show, and the way to something.
  An icon, what there is not under a heading (`headingLevel`: 2, or 3 when `compact`), why, and what to do about it
  (`actions`: buttons, `ButtonLink`s). `compact` inside a `Panel` or across a table's columns, its words wrapping
  where the table's cells do not.
- The template's sign-in page has single sign-on beside its password, to a placeholder address; the gallery's, a
  password and Gitea, on its way and back with an account not linked.

Nothing to change in an application.

## [0.7.0] - 2026-10-31

- **`PromptComposer` shows what a request goes with, and takes files.** `attachments` is a row above the field,
  inside its frame, each item kept whole and wrapping on a phone. `onFiles` is given the files dropped on the frame
  (it is marked while files are dragged over it) or pasted into the field, a screenshot for one; a paste of text
  stays a paste, and nothing is taken while the composer is disabled. What to do with them is the application's.
- **`AttachmentChip`**, new: something attached to a request or a message, a file or a record. An icon or a small
  picture, its label cut where room ends, a detail beside it (a size, "Uploading…", why it could not be taken, in the
  loss's tone with `tone="danger"`), a spinner while `busy`. It may lead somewhere (`href`, drawn by the
  application's link, or by its own `linkComponent`: `'a'` for a file the browser opens itself) and be taken away
  (`onRemove`, a button named "Remove <label>").

Nothing to change in an application.

## [0.6.0] - 2026-10-30

- **`AIAgentActivity` draws an agent's notes as its words, not as steps.** An item of `kind: 'note'` (what the
  agent thought, what it does next) is drawn with the notes beside it as paragraphs (`AgentActivityNotes`), whole,
  without a mark, a state or the timeline's line; the timeline is cut where they come, and a step after them begins
  a stretch of its own. The one still being written ends with a caret. A group is named for screen readers by
  `notesLabel` ("Notes"), and only steps are counted in "N of M completed".
- **`AIAgentActivity` folds under its heading** when `collapsible` (`open`, `defaultOpen`, `onOpenChange`): its
  header's line is the button that opens and folds its steps, and "Expand all / Collapse all" show while it is open.
- **`AIResponseThinking` says what an assistant is doing while nothing of its answer is written**: dots rising in
  turn, what it does under a shimmer and for how long, then what it is about, a line at a time (held under the
  pointer). Given to `AIResponse` as `thinking`, it takes the place of the skeleton, and the header leaves out its
  own "Thinking". Only what it does is read out as it changes.
- `AIResponseActions` draw nothing while an answer has not begun: there is nothing to copy, regenerate or judge.
- **`PromptComposer` can float** (`floating`) at the foot of what scrolls under it, with no band behind it: its
  frame lifted by a shadow, blurred glass under the glass material.

Nothing to change in an application.

## [0.5.4] - 2026-10-28

- **What `QueryState` fades in is no layer of its own once it has arrived.** Its fade (`animate-reveal`) was
  kept to its end (`both`), and an animation of opacity kept so stays in effect: each block it revealed stayed
  a stacking context and the root of its glass's backdrop. A layer opened in one without a portal, as
  `LookPicker`'s choices are, went under the blocks after it, and under the glass material blurred nothing of
  them. The fade is filled backwards now, and leaves nothing once it has run; it looks the same.
- So a `LookPicker` can sit in a page's panel as well as in the top bar.

Nothing to change in an application.

## [0.5.3] - 2026-10-28

- **A field that takes text has no focus ring.** A browser marks a text field as reached by the keyboard at a
  click too, so the ring was drawn around every field clicked into, a rectangle inside a rounded frame where the
  field is bare (`PromptComposer`'s text, `SpotlightSearch`'s query). The field's caret and its border show its
  focus now; the ring stays on everything else the keyboard reaches (a button, a link, a box, a slider), and on
  a field too under forced colours (Windows' contrast themes), where a border no longer changes.
- `TimeRangePicker`'s time and `SmartComparison`'s search, whose focus only the ring showed, take the border of
  the form's `Input` in focus.
- A change of the design on purpose: `check:package`'s reference was taken again, the 25 blocks as they were
  and the new rule's (`docs/fidelity.md`).

Nothing to change in an application.

## [0.5.2] - 2026-10-28

- **`PromptComposer`'s controls wrap where they do not fit beside the send button.** They were kept on one line
  that never shrank, so on a phone a third control (a model's menu, an effort's, a meter) ran under the send
  button. Each is still kept whole: what does not fit goes onto another line, and the footer onto its own, cut
  short there. Nothing changes where they fit.

Nothing to change in an application.

## [0.5.1] - 2026-10-28

- **`PromptComposer` takes `controls`**: what a request goes with (a model's menu, a meter of what it holds), under
  the field before the footer, kept whole while the footer's text alone is cut short on a narrow screen.
- **A popover, a menu or a list is placed again as what it holds changes size** (`useAnchoredLayer`, a
  `ResizeObserver` while it is open). Opened above its button with what it waited for still loading, it grew down
  over its button and past the window once that arrived; it rises now, and stays in the window.

Nothing to change in an application.

## [0.5.0] - 2026-10-28

- **`AIResponse`, EasyUI's `ai-response`** (from `7c106d4`), and its parts `AIResponseHeader`, `AIResponseContent`,
  `AIResponseSources`, `AIResponseToolsSummary` and `AIResponseActions`, with `safeHref` and
  `useAIResponseContext`: an assistant's answer, its Markdown read as it streams and never as HTML. A same-site
  link in it is the application's (`LinkProvider`), any other opens a new tab, and a dangerous one is no link at
  all. On the design's tokens, its code in the package's `CodeBlock` (EasyUI's own `CodeBlock`, which would have
  shadowed it, is not exported), hints in place of titles: `docs/easyui-changes.md` lists the changes.
- **`PromptComposer`**, ioiti-ui's own: a request typed to an assistant, which grows with its text, is sent with
  Enter (Shift+Enter breaks a line; on a touch screen Enter is a new line and the button sends), stopped while it
  is answered (`busy`, `onStop`), and offers requests to start from (`suggestions`); why nothing can be sent in a
  hint (`disabledReason`).
- `AIAgentActivity` has its tests (it had none). Nothing to change in an application.

## [0.4.6] - 2026-10-28

- **`UndoToast`'s bar moves.** It stood full while the time went: its width, set at each frame, went through a
  transition (EasyUI's 50 ms) started again at each frame, which never left its start. It jumped to the time left
  only while the pointer was on it, where the pause took the transition away. It has none now.
- **It counts down each time it opens.** A pause from its last time outlived it: its Close or Undo pressed with the
  mouse took the focus, which stops the time, and was gone with the toast before the focus could leave it (as the
  pointer was, still on it); opened again, it stayed still, and open, until the pointer went over it and out. It
  starts afresh now.
- **Its time runs on under the pointer** (EasyUI's stopped there). It still stops while the keyboard is in it, the
  time to reach Undo for who cannot see the bar or point at it; a pointer moves the focus in only by pressing Undo
  or Close, which end it. Nothing to change in an application.

## [0.4.5] - 2026-10-28

- **What animates its layout in a `Popover` follows it at once as the page scrolls.** A `SegmentedControl`'s fill
  in it (as in a `TimeRangePicker`'s start and end), an `AnimatedTabs`' indicator, was measured from the window:
  the popover moved with its button, and the fill, seeing itself moved, slid after it for half a second, out of
  its place. The popover is the root of its content's layout animations now (framer-motion's `layout` and
  `layoutRoot`): the fill keeps its place in it, and still slides from one segment to the next. Nothing to change
  in an application.

## [0.4.4] - 2026-10-28

Three components could bring their page down, rendered again and again until React gave up ("Too many
re-renders", its error #301). Nothing to change in an application.

- **`RelativeTime` never brings its page down as its moment turns a minute, or two days, old.** It goes on to
  the clock read less often (each minute, each hour) once that clock too says the moment old enough, and is said
  each second (each minute) until then. It went on as soon as the clock it was on said so, while the other, read
  longer ago, still said the moment younger and sent it back: the two sent it to each other without end, wherever
  a time older kept the other clock going. The gallery's Data display page fell so 40 s after it was opened.
- **`LiveValue` and `NumberInput` take a value that is not a number (`NaN`) for none, as `null`**: a dash, an
  empty field (stepped from its minimum, or 0). Never equal to itself, it was a new value at every render, each
  asking for another, from the first.

## [0.4.3] - 2026-10-28

Nothing is wider than the screen on a phone any more, where pages scrolled sideways, onto nothing or onto a
chart drawn past its card. Nothing to change in an application.

- **The shell's page never scrolls sideways.** What would stand beyond its edges is cut there (`overflow-x:
  clip`, the page positioned), where the page slid sideways onto nothing; what sticks to its top still does.
  What is wider than the screen scrolls in a frame of its own (`Table`).
- **A chart takes its width from its container alone** (`LineChart`, `BarChart`, `DonutChart`, `FunnelChart`,
  `ActivityHeatmap`, `LiveLineChart`, `StatCard`'s line: `contain-inline-size`). Drawn 640 px wide before it
  was measured, a chart in a grid's single column (every grid on a phone) held the column open at that width,
  was measured so, and stayed wider than the screen.
- **A chart's table for screen readers is in a box of its own** (`LineChart`, `BarChart`, `DonutChart`,
  `FunnelChart`), read as before: a table is never narrower than its rows, and one made 1 px wide (`sr-only`)
  stood as wide as its text, beyond the page, which then scrolled sideways onto nothing.
- **A `Panel` is never wider than its place** (`min-w-0`). In a grid's single column, a line that does not wrap
  (`truncate`) held the column, and every card in it, wider than the screen; it is cut short now, as it was meant
  to be.
- **What scrolls sideways holds what it scrolls** (positioned): `Table`'s frame, the data table's table and its
  filters. The words of a cell for screen readers (`sr-only`, placed absolutely) stood out of a frame that was
  not, past the page. `SignedValue`'s rolling digits (`animate`) keep their words with them the same way.
- **`AnimatedTabs`' row is never wider than its container.** Where its tabs do not all fit (a phone), it scrolls
  in itself, without a bar, each name on one line; the names broke over two lines and the row stood past the
  page. `tabsContainerClassName` still adds to it.
- **`CopyChip`'s `truncate="end"` cuts the value to its chip**: the hint around it (`Hint`'s `wrap`) gives way
  where it is let to (`className="min-w-0"`, which no other use of the package gives), where the value was never
  cut and the chip stood as wide as the whole of it.
- Each is held by a test (`narrow-screens.test.tsx`, the shell's scrolling).

## [0.4.2] - 2026-10-28

- **The top bar's trail never runs under what stands beside it.** On a wide screen the whole trail is shown as
  long as it fits the room the top bar leaves it (the chips and the controls at its end take theirs first): the
  page's own name may be cut short, down to 8rem, the steps before it never. Where it does not fit, its last two
  steps take its place, as on a narrower screen; it comes back once there is room. The steps before the page kept
  their width whatever the room, so at 1,024 px a chip ("Restart needed") was drawn over them, and without one they
  ran under the controls. The whole trail that gives way stays laid out, out of sight, of the keyboard's reach and
  of screen readers (`inert`, `aria-hidden`), to be measured again; where there is no `ResizeObserver` it is shown,
  as before.
- `Breadcrumb`'s names carry `data-crumb-name`.

## [0.4.1] - 2026-10-27

- **`LineChart` writes a day as the rest of the design does**: "07 Oct" on its time axis and "07 Oct 2026" at
  the top of its tooltip, as `formatDay` and `formatDateTime` write them (and a `BarChart` of days, whose labels
  an application gives with `formatDay`). It wrote "7 Oct", so two charts of the same days one above the other
  read differently. `formatTimeTick` with it.

## [0.4.0] - 2026-10-27

What an application needs to give up its own bar of unsaved changes, its guard of leaving, its live figures and
its charts for the package's: the options they lacked. Each is new and off unless given; nothing to change in an
application but `formatRelative`'s "in 0 s" (below).

- **`SaveBar`**: `saveDisabled`, a Save that cannot be pressed while what there is to save is not valid yet;
  `error`, why it cannot (or why the last save failed), said at once to a screen reader (`role="alert"`). The
  gallery's bar says it when its limit is emptied.
- **`RouterLeaveGuard`**: `within`, the address under which the changes are kept, the page's own views sharing
  one draft (`/settings` for `/settings/mail` and `/settings/billing`): going from one to another is no leaving;
  `allowed`, the addresses the page may go to without asking, whatever is lost (the sign-in page a lapsed
  session is sent to, where staying would save nothing).
- **`SignedValue`**: `stale` (and `staleLabel`), as `LiveValue`'s: the figure muted, its sign kept, and
  "(stale)" for a screen reader; an animated one does not roll its digits anew as it goes stale.
- **`RelativeTime`**: `past`, a moment that has happened, read on a clock a little ahead of this one (a
  server's): said "0 s ago", never "in 2 s"; its full date stays the moment given.
- **`formatRelative`**: now itself, to the half second, is "0 s ago"; it was "in 0 s".
- **`useNow`**: a clock set back while nothing read it is read again; it kept the time ahead until the clock
  caught up with it.
- **`BarChart`**: `formatTitle`, a category's heading in the tooltip and its row of the table ("Monday" where
  the axis says "Mon"); `details`, more to say of a category, in the tooltip and a "Details" column of the
  table; `tickAt`, the categories the axis names (a time axis's round moments), as many as fit otherwise;
  `integer`, whole numbers on the value axis, for counts; `marked`, one category set apart among those it is set
  against (a result among random ones), for one series: its bar in the series colour and a line through it,
  named above the plot, the others in the muted grey. A missing value (`null`) is no bar, and a dash in the
  tooltip and the table.
- **`LineChart`**: `details`, as `BarChart`'s, under a moment's values; `connectGaps`, one line across the
  missing values where it would break.
- **`ChartLegend`**: the shape `marker`, a moment marked across the chart (`LineChart`'s markers).
- **`ChartDetail`**, the type of a detail (`{ label, value }`), exported.
- The gallery shows each of them: the charts' titles, details, a run set apart among random ones, a restart in
  the legend; a stale signed value; a moment received on a clock ahead.

## [0.3.0] - 2026-10-27

A fifth accent, `bloom`: the colours of a printed flyer, a soft gradient with a grain. A check box whose mark
draws itself, and a sheet that can push the page aside. And motion, calm and the same everywhere: a page and a
look that change in one cross-fade, toasts that leave, and one motion for everything in front of the page. And
the data tables' filters as Elastic UI's filter group.

And 37 components more, what pages wrote by hand or did without: charts (bars, a donut, lines over time,
sparklines, a legend, lists of bars, a progress), the data a page shows (terms and their details, code in the
design's code colours, changes from before to after, more on demand, a value to copy, a moment from now, a
figure watched, avatars), menus and inputs (a popover, a menu and a context menu, a segmented control, a number,
sliders, several values as chips, a value edited where it is, a range of time and its refresh), and the flow of
an application (a skip link, the bar of unsaved changes and the guard of leaving, keyboard shortcuts, panels to
resize, a tour of a page).

- **Bloom**: the flyer's orchid on what is chosen, current or primary, on links, the focus ring and one-series
  charts, as every accent's colour. A filled button and the application's mark take the flyer's gradient
  itself, lilac to pink to tangerine, under a fine grain, with the page's ink on it in both themes. With
  glass, the backdrop is the flyer: its pink, its tangerine and its mustard, grainy too. The grain's specks
  are the page's own colour (white in light, black in dark): they never bring the backdrop nearer the text on
  it. Text holds 4.5:1 on every surface of the 20 looks, on every point of the gradient, the grain's strongest
  speck included; the funnel ramps passed the dataviz validator.
- **Tokens** an accent with a gradient sets: `--brand-gradient`; `--brand-fill`, the gradient under its grain,
  for `accent:bg-(image:--brand-fill)`; `--brand-fill-foreground`, the text on it, for
  `accent:text-brand-fill-foreground` (the fill's own text where the accent has no gradient); `--brand-grain`;
  and the backdrop's other washes, `--brand-wash-2` and `--brand-wash-3`.
- **Two images**, `grain-white.png` and `grain-black.png`, beside `accents.css`, which names them: tiles of fine
  noise, a speck to a pixel of a retina screen, made by `scripts/grains.mjs`. An application's build writes
  them beside its own files, never inlined (`img-src 'self'` holds).
- **`Button`'s filled variants (and `ButtonLink`) and `AppBrand`'s mark** draw the gradient where the accent has
  one; with any other accent, nothing changes. `SplitButton`'s primary and the primary actions of
  `SelectionBasket` and `SmartComparison` keep the accent's fill.
- **The gallery**: bloom in the picker, the Themes, Colours and Chart colours pages; the contrast of the text on
  the gradient in every look.
- **`Checkbox` is EasyUI's draw-checkbox**: its mark draws itself and the box settles with a small pop, a soft
  box in the design's grey when checked (the accent's colour under an accent). The same props, and
  `indeterminate`, a bar, which screen readers hear as partly checked. The focus ring shows on it (the box it
  replaces hid it), and its label alone names it, its description read after. The boxes of `AdvancedDataTable`
  (rows, cards, header, column list) are the same box, no longer the browser's. A Check box demo in the gallery.
- **`Flysheet`**, EasyUI's sheet with what Elastic UI's flyout does: from any side, swiped away on a touch
  screen; a side sheet in three widths or any (`size`, `minWidth`, `maxWidth`), widened or narrowed by its edge
  or the arrow keys on it (`resizable`, `onResize`); pushing the page aside instead of covering it, from a
  window 1024 px wide (`type="push"`, `pushMinWidth`; `--flysheet-push-left` and `--flysheet-push-right` for
  what an application fixes to the window); without a backdrop, the page in use (`modal={false}`); its close
  button outside (`closePosition`); the padding of its parts (`padding`); a child sheet, a `Flysheet` in the
  content of another, beside its parent or over it on a narrow screen, closed with it; why it closed
  (`onOpenChange(false, { reason })`). Its parts: `FlysheetTrigger`, `FlysheetContent`, `FlysheetHeader`,
  `FlysheetTitle`, `FlysheetDescription`, `FlysheetBody`, `FlysheetFooter`, `FlysheetClose`. Shown on the
  gallery's Overlays page.
- **A change of page in one cross-fade** (`AppShell`, `RouterAppShell`): the page left fades out in 150 ms as
  the new one fades in and rises 6 px in 240 ms, the sidebar and the top bar staying as they are, and in use.
  React 19.3's `ViewTransition`, which React Router's changes of page start; with another router, a new
  `pathname` given to `AppShell` in a React transition. A change of the query alone, Back and Forward, and a
  browser without view transitions change the page at once; where motion is reduced, the new page fades in
  without rising. What is fixed over the page stays above it while it changes (a dialog, a sheet, the drawer,
  the toasts), its glass blurring the page behind it as ever. Another page opens at its top before the browser
  paints.
- **A change of look in one cross-fade**: a theme, an accent or a material chosen changes the whole page at once,
  where a mix of 150 ms colour fades and snaps did; the components' own transitions hold still meanwhile. A press
  is answered at once all the same: where the browser draws no frame soon, the change comes without its fade. The
  theme button's icon turns.
- **Within a page**: a toast leaves, its exit played, before the next one comes (`ToastProvider` took it away
  before its exit could play); what arrives where a skeleton was fades in (`QueryState`), what was there already
  is shown as it is; a meter slides to its ratio; the icon buttons and `ButtonLink` give when pressed, as
  `Button` does.
- **One motion for what floats**: popovers, menus, tooltips, peek cards, the palette and the toasts arrive with
  `springSnappy` and leave with `easeExit`, quicker than they came; sheets and the drawer slide with
  `springSheet`, the sidebar's width and pill too; scrims fade in with `easeFast` and out with `easeExit`.
  `SettleModal` grows from what opened it, without its overshoot. The components' own values are listed in
  `docs/easyui-changes.md`.
- **Tokens**: `motionTransitions.springSheet` and `.easeExit`. For the stylesheets, `ioiti-ui/motion.css`
  (imported by `design.css`): `ease-soft`, `ease-fast` and `ease-exit`, framer-motion's curves, and
  `animate-reveal`; every `transition-*` class takes `ease-fast`'s curve, its 150 ms kept. `motion-safe:` and
  `motion-reduce:` follow `IoitiProvider`'s `reducedMotion` as well as the system (`data-reduced-motion` on
  `<html>`), and the loops of spinners stop where motion is reduced. `over-page`, for a layer an application fixes over
  its pages, keeps it above a change of page. It only adds: the reference blocks of the design hold.
- **The gallery**: the Motion page shows the curves in CSS, a change of page and of look, what moves within a
  page and the motion of what floats.
- **The data tables' filters as one group of buttons** (`AdvancedDataTable`, `DataTableFilters`), as Elastic UI's
  filter group: a button for each column that filters, joined in one bar, saying how many options it has or how
  many are ticked. It opens its options in a list to tick, each with the rows it would leave under the search and
  the other filters, with a search of its own from eight options; a column of two options is an on/off pair,
  pressed one at a time. `ColumnDef`'s `filterDisplay` (`auto`, `list`, `toggle`) chooses; "Clear filters"
  clears them all. A list follows its button as the page scrolls; on a phone, a tap opens it without the
  keyboard, which comes when its search is tapped. `useDataTable()` gives `setFilter` and `countOptions`. Shown on the gallery's Data display
  page, the orders filtered by customer, status and channel.
- **`Kbd`**: the keys of a shortcut as this computer writes them: `mod+k` is ⌘K on an Apple computer, Ctrl K
  elsewhere; `g o` is G, then O. A screen reader hears them in words ("Command K").
- **`CopyButton`**: copies a value and says it did, a check for two seconds and its hint saying what came of it
  ("Copied", "Couldn't copy"), the words said to a screen reader; the focus stays on it.
- **`SegmentedControl`**: two to five choices in one bar, the chosen one filled as a primary button is (with the
  accent's fill), the fill sliding to the next. A radio group to the keyboard, its arrows moving and choosing;
  or the tabs of panels (`role="tablist"`).
- **`useNow`**: the time now, read again every interval; the components asking for the same interval share one
  timer, which stops when none is left.
- **The charts' small text** (StatCard, FunnelChart, ActivityHeatmap, LiveLineChart) is the design's muted text,
  4.5:1 on every surface of every look: it was 3.6:1 on the dark card. Their tooltips follow the pointer as what
  floats moves, and jump to it where motion is reduced; the focus on a chart is the global ring.
- **`Sparkline`**: the trend of a figure, small and without axes, for a `KpiTile` or a table's cell: a line in the
  colour of its direction (or the tone given, where down is good), or bars from zero, a loss below. A screen
  reader hears what it shows, from its first value to its last, its highest and lowest.
- **`ChartLegend`**: what a chart's colours stand for, each swatch drawn as the chart draws its series (a bar, a
  line, a dashed line, a point), a figure beside it where there is one; with `onToggle`, each item shows or hides
  its series. For an application's own charts too.
- **`BarChart`**, EasyUI's: values by category, side by side or stacked (changing it moves the bars from one to the
  other), in the design's colours: one series in the series colour, things compared in the four compare colours,
  never recycled. Losses are drawn below a zero line, each bar rounded at its far end, stacked by sign;
  `tone="sign"` colours each bar as a gain or a loss (daily margins). The arrow keys move from one category to
  the next; a table gives screen readers every figure; its legend shows and hides a series.
- **`DonutChart`**, EasyUI's: parts of a whole, or a gauge (`variant="semi"`). Four segments take the compare
  colours; the fifth and those after it are one segment, "Other" (`otherLabel`), in grey. Its centre and its legend
  say a segment's figure and share; a table gives screen readers every segment, those grouped included.
- **`LineChart`**: values over time, on an axis of the time zone's round moments: up to four series compared in
  the compare colours (a benchmark dashed), or one with an area under it; its `references` (a limit, in its tone)
  and `markers` (a restart); zero kept on the axis or the axis fitted to the values. A gap in the data is a gap
  in the line. The pointer or the arrow keys read a moment, every series in its tooltip; a table gives screen
  readers every one; its legend shows and hides a series. Where `LiveLineChart` shows a value as it arrives,
  `LineChart` shows a history.
- **`MeterTone`**, the type of `Meter`'s four tones, is exported: the tone of a chart's limit, and of what follows.
- **`ProgressBar`**: how far a piece of work has come, in words beside the bar and for a screen reader ("42 of 120
  files"), in a tone when it goes wrong; its length unknown, the fill breathes, still where motion is reduced.
  For a ratio against a limit, `Meter`.
- **`BarList`**: things ranked by a figure, a row each of its label, its bar and the figure, a row leading where
  it counts what is there.
- **`DescriptionList`**: terms and their details, a `<dl>`: a summary in rows, a record's details with its terms
  in a column of their own (`columns`), figures side by side, each term over its figure (`grid`), facts in a line
  (`inline`); `divided`, `boxed`, `compressed`, and `numeric` for figures that line up. As Elastic UI's
  description list does.
- **`CodeBlock`** and **`Code`**: code to read and copy (a payload, a configuration, a command), coloured in the
  design's code colours, which nothing drew with until now: json, js and ts (with jsx), css and a shell, or a
  tokeniser of the caller's (`highlight`). Its lines numbered, some marked, a label above it, a long one scrolled
  or wrapped, a button that copies it; on a surface every code colour is read on at 4.5:1 in every look, which
  the contrast tests now hold. `Code` is the word of code in a sentence. As Elastic UI's code block does. The
  gallery's code is drawn with them.
- **`ChangeList`**: what changes, each from its value before to its value after (a configuration about to be
  applied, a record edited), what is added new and what is removed said so, with a note, in groups; screen
  readers hear "from … to …".
- **`Disclosure`**: more, shown on demand, the browser's own `<details>` (find in the page opens it on what it
  finds), plain or boxed, held by its caller or not; its height follows what it holds where the browser can
  animate to a height of auto, at once where motion is reduced.
- **`Popover`**: a panel beside a button (filters, a few settings), in the page's body, beside its button where
  the window has room and following it as the page scrolls; the focus goes in, and Escape, a Tab past its end or
  a press elsewhere closes it and gives the focus back. Not modal; inside a dialog or a sheet, Escape and Tab stay
  its own. Every layer placed beside its trigger from now on is placed by the same code (`src/lib/anchor.ts`).
- **`DropdownMenu`** and **`ContextMenu`**: the actions on a thing, behind a button or at the pointer (a right
  click, a long press, Shift+F10, the menu key). An item acts, leads somewhere (a link, opened elsewhere with ⌘
  or Ctrl), is ticked, or is one of a few; groups under their names, separators, shortcuts shown with `Kbd`, the
  one that removes in the negative colour; more in a sub-menu, which takes the menu's place with a row going
  back, on a phone as on a computer (Elastic UI's context menu panels). The arrows move, a letter jumps to the
  next item that starts with it, Escape closes, Tab leaves; the focus is back on the button before an action
  runs, so that a dialog it opens gives it back there.
- **`NumberInput`**: a number to type, or to change with the arrow keys (ten at a time with Shift, Page Up and
  Down, Home and End to its bounds) and the − and + buttons; what is typed stays as it is until it leaves the
  field ("1." on the way to "1.5"), a comma or a point marking the decimals; it keeps to its minimum, its maximum
  and its step, whole numbers when asked, with a unit before or after it. A spin button to a screen reader, its
  value said with its unit.
- **`Slider`** and **`RangeSlider`**: a value along a scale, or a range between two, the browser's own range input
  (its arrows, Page Up and Down, Home and End, said in words to a screen reader), its thumb ringed in the accent;
  ticks with their labels, bands of the track in a tone (where a value is safe, to watch, too far), a field beside
  it to type the value. As Elastic UI's range and dual range do.
- **`MultiSelect`**: several values from a list, each a chip in the field: typing filters the list, the arrows
  move in it, Enter ticks or unticks, Backspace in an empty field removes the last chip; options in groups, with
  a second line, "+N" past `maxChips`; with `onCreateOption`, what is typed becomes a value of its own (a tag).
  The field keeps the focus, the list floats beside it; inside a dialog, Escape closes the list only. As Elastic
  UI's combo box does.
- **`Badge`**'s × has a name of its own (`removeLabel`: "Remove Lyon"), may be no stop of the keyboard
  (`removeFocusable`), draws no ring of its own, and takes a press 24 px wide.
- **`InlineEdit`**: a value edited where it is shown, a name or a title: it reads as text, a click or Enter turns
  it into a field, Enter saves and Escape gives up (inside a dialog, its Escape is its own). A save that takes its
  time shows it; one refused says why and keeps the field; the focus comes back to the value. As Elastic UI's
  inline edit does.
- **`TimeRangePicker`** and **`AutoRefresh`**: a range of time as people say it ("Last 15 minutes", "Today"), which
  stays true as time goes by, each end `now`, `now` moved and rounded (`now-15m`, `now/d`) or a moment: chosen in
  two clicks (a quick select, the ranges commonly used, those recently used), or its ends set one by one (a moment
  on the calendar, a time from now, now) and applied with Update; refreshed by a press or on a timer (`refresh`,
  `onRefreshChange`), which waits while the page's tab is hidden. `AutoRefresh` is the timer alone. As Elastic
  UI's super date picker does.
- **`resolveTimeRange`** gives a range's two moments now (for `rangeParams` and a query), **`formatTimeRange`** says
  it in words; type **`TimeRange`**.
- **A skip link in the shell** (`AppShell`, `RouterAppShell`): the first stop of the keyboard, "Skip to the page",
  shown once it has the focus, gives the focus to the page past the menu and the top bar; the address keeps no
  fragment of it.
- **`SaveBar`**: the bar of unsaved changes at the bottom of the page while there are any (what there is to save,
  Discard and Save, saving and an error), in sight as the page scrolls; a screen reader hears it once. The toasts
  rise above it while it is there (`ToastProvider` clears what sits at the bottom of the page). As Elastic UI's
  bottom bar does.
- **`RouterLeaveGuard`** (`ioiti-ui/react-router`): asks before the page is left with changes not saved, another
  page of the application (a dialog: Stay, Leave) or the tab closed or reloaded (the browser's own question); a
  change of the query or of the part shown is no leaving. Needs a data router (`createBrowserRouter`).
- **`SettleModal`**'s description is read with its title (`aria-describedby`).
- **`useShortcut`** and **`ShortcutsDialog`**: a keyboard shortcut registered where it means something, heard while
  that part is on the page: a combination (`mod+k`, ⌘K or Ctrl K), a sequence (`g o`), a character (`?`). Keys
  without ⌘ or Ctrl wait while text is typed, every key while a dialog is open. Those given a description are
  listed by group, with their keys, in `ShortcutsDialog`, which `AppShell` draws and `?` opens once there is one
  to list (`shortcutsDialog={false}` for none). Each application has its own registry (`IoitiProvider`).
- **`ResizablePanels`**, **`ResizablePanel`** and **`ResizableHandle`**: panels side by side or one over the other,
  each sized by the handle between them, dragged or moved with the arrow keys once it has the focus (Shift for
  more, Home and End to the panels' bounds, Enter to fold a collapsible panel away and back, a double click back
  to the first sizes); a separator with its value to a screen reader; one under the other under `stackBelow`. As
  Elastic UI's resizable container does.
- **`ProductTour`**, EasyUI's: a walk through a page, one part at a time, the page dimmed around it (the design's
  scrim, the glass's under glass) and scrolled to it, its step beside it, at the bottom on a phone; a part is an
  element's selector, a getter or a ref. A dialog named by its step's title: the arrows move, Escape ends it, Tab
  stays in its card, the focus comes back where it was. Its cutout glides as a sheet does, still where motion is
  reduced.
- **`Avatar`** and **`AvatarGroup`**: a person, as their picture (from the application's own origin) or their
  initials, named for a screen reader; together, overlapping, each named in a hint, "+N" naming the rest, an
  avatar lifting a little under the pointer (not where motion is reduced).
- **`LiveValue`**: a figure that changes as it is watched (a price, a queue): each change shows in its tone a moment
  and fades back, a fade that stays where motion is reduced; muted, and said stale to a screen reader, once what
  sends it stops; the tones swapped where down is good.
- **`RelativeTime`**: a moment said from now ("3 min ago", "in 2 h"), kept true as time goes by at the precision it
  is said in (each second under a minute, each minute up to two days, then each hour), its full date in a hint
  and for a screen reader; every time on a page shares one clock for each precision (`useNow`). The gallery's
  dashboard says its events' times so.
- **`CopyChip`**: a value to read and copy, in a chip with its `CopyButton` (a reference, an API key, a webhook's
  address); a long one cut in its middle, its ends telling it apart, or at its end, the whole of it in a hint and
  for a screen reader.
- **`DateRangeFilter`** takes the page's presets (`presets`: so many days, or a range of their own, type
  `DateRangePreset`), the day they end on (`today`: the last day there is data for), the calendar's bounds
  (`minDate`, `maxDate`) and no "All time" (`allTime={false}`). Without them, it is as it was.
- **`Input`** shows a unit before or after its value (`prefix`, `suffix`: "€", "ms", "https://"), its text kept
  clear of it; a screen reader hears it as the field's description, not in its name.
- **`KpiGrid`** lays its tiles in the columns asked (`columns`: 2 to 6 from a wide screen), two on a phone; four by
  default, as it was.
- **`SpotlightSearch`** draws what it was given and did not show: an entry's `icon`, its `shortcut` (its keys, with
  `Kbd`), and the `recentSearches`, offered while nothing is typed and typed again when chosen. `grouped` lists the
  entries under their categories. Without them, it is as it was.
- **`AnimatedTabs`** is a tablist where its tabs switch panels: tabs, the panel named by the tab shown, one stop of
  the keyboard whose arrows, Home and End move and choose (`label` names it). Tabs that lead to pages stay links.
  A badge of 0 is a badge, where a bare "0" was drawn.
- **`OTPInput`**'s boxes look like `Input` (its border, its surface and its text in both themes, its focus in the
  accent), where EasyUI's were grey with a violet focus: a code's boxes under a password field look like it.
  `boxClassName` still restyles them.
- **`NotificationBell`**'s button looks like the top bar's other buttons (`IconButton`): square, quiet until hovered,
  giving a little when pressed, held as pressed while its panel is open; EasyUI's was a bordered box that grew under
  the pointer. `triggerClassName` still restyles it.

An application changes nothing. `ioiti({ accent: 'bloom' })` makes bloom its own; `ACCENTS` and the type
`Accent` have one more value, which a `switch` naming every accent must handle. `Checkbox` keeps its name and
its props: the new box comes with the update. So does the motion, on React 19.3 at least: an application on
React 19.2 updates `react` and `react-dom`. `IoitiProvider reducedMotion="always"` reduces it everywhere. A
table's filters change their look: a column of two options becomes an on/off pair (`filterDisplay: 'list'`
keeps it a list), and `initialFilters` works as before.

The new components add names to the package's interface (`src/index.ts`; `RouterLeaveGuard` to
`ioiti-ui/react-router`), and change nothing an application has: what it sees change is the charts' small text,
lighter on dark (the design's muted text, where it was under 4.5:1); the shell's skip link, shown once the
keyboard reaches it; `?` listing the application's shortcuts once it registers one (`shortcutsDialog={false}`
for none); and `Badge`'s ×, which draws no ring of its own.

## [0.2.1] - 2026-10-27

Found while moving WATA's admin interface onto the package, the one place where it did not do what the
interface it came from did.

- **A link to a part of the page shown is the browser's again** (`RouterLink` of `ioiti-ui/react-router`): an
  address that is only a fragment (`#trust`, a check of `CheckList` leading to what says more of it) is drawn as a
  plain `<a>`. Through React Router's `Link` it became `/page#trust`, dropped the address's query and scrolled
  nothing: the router does not scroll to a fragment, and the shell's page, not the window, is what scrolls. Any
  other address still goes through the router.

An application changes nothing.

## [0.2.0] - 2026-10-27

Two more choices beside light and dark, each person's own: an accent and a material. Neutral and flat are
the design as it was: an application that gives neither looks as it did.

- **The accent and the material**: `useTheme()` gives `accent`, `material`, `setAccent` and `setMaterial`;
  `ACCENTS` and `MATERIALS` list them (types `Accent`, `Material`). A choice is kept in the browser beside the
  theme's (`<key>.accent`, `<key>.material`), and the pre-paint script writes `data-accent` and
  `data-material` on `<html>`: nothing for neutral and flat.
- **`LookPicker`**: the button that chooses them, for beside the theme's (`topBarEnd`).
- **`ioiti({ accent, material })`**: the application's own, shown from the first paint until a person picks
  another.
- **The stylesheets**: `ioiti-ui/accents.css` (the `brand` tokens of violet, indigo and blue, and the focus
  ring and one-series charts in their colour) and `ioiti-ui/glass.css` (the backdrop, deeper shadows, and the
  `glass-bar`, `glass-card` and `glass-float` utilities), both imported by `design.css`, with the variants
  `accent:` and `glass:` for an application's own classes. Text holds 4.5:1 on every surface of the 16
  looks, glass laid over its backdrop's strongest colours; the design's own blocks are unchanged.
- **The accent on the components**: what is chosen, current or primary (a filled button, a box checked, a
  switch on, the day picked, the step done, the tab, option, row or page shown, a progress, a link) in the
  accent, through `accent:` classes after the components' own (`docs/easyui-changes.md`). The tones keep their
  colours.
- **Glass on the components**: the sidebar and the top bar (`glass-bar`), panels, tiles and cards
  (`glass-card`), and what floats over the page, the only glass blurred (`glass-float`): popovers, menus,
  dialogs over a lighter scrim, toasts, tooltips, the drawer. Fields, rows and buttons stay solid.
- **The gallery**: the picker in its top bar; a Themes page; the accents' and the glass's tokens on the Colours
  page, with the contrast of the look shown and of every look; each accent's chart colours; glass on the
  Surfaces page.
- **The template**: the picker beside the theme's button, and how to give the application's own look.

An application changes nothing to look as it did. To give it a look of its own, add `accent` and `material`
to `ioiti()` in `vite.config.ts`; to let each person choose, put `<LookPicker />` before `<ThemeToggle />` in
the shell's `topBarEnd`. A canvas chart keyed on the theme to redraw should be keyed on the accent too.

## [0.1.0] - 2026-10-26

The first version: the design and the components of WATA's admin interface (WATA v0.50.1), as a package any
application can install. Held to the original's built CSS block by block, and compared in a browser: the same
tokens and the same shell, in both themes (`docs/fidelity.md`).

- **The design**: `ioiti-ui/styles.css` (Tailwind CSS 4 and the design in one import) or `ioiti-ui/design.css`
  (the design alone); the tokens of both themes, Geist and JetBrains Mono, the global focus ring; the
  pre-paint theme script (`ioiti-ui/theme.js`), under the application's own key.
- **The components**: EasyUI's 44, as WATA's admin had them (`docs/easyui-changes.md`); the blocks of WATA's
  pages (`Panel`, `PageHeader`, `KpiTile`, `Meter`, `Hint`, `ButtonLink`, `PeekLink`, `CheckList`,
  `ExportButton`, `DateRangeFilter`, `ConfirmAction`, `StatusBadge`, `SignedValue`, `QueryState`); and the
  recipes its pages wrote by hand (`Field`, `IconButton`, `Table` and its parts, `TextLink`, `EmptyText`,
  `ErrorText`, `KpiGrid`).
- **The shell**: `AppShell` (sidebar, top bar, the trail of where a page is), `AppBrand`,
  `SidebarFooterButton`, `StateChip`, `NotFoundState`, `NotFoundPage`, `AuthLayout`; the menu as data
  (`Menu`), the page's name (`PageHeader`, `usePageName`, `useTabTitle`).
- **The providers**: `IoitiProvider` (theme, animations, the application's name), `LinkProvider` (the
  application's links for every component), `ThemeProvider`, `ToastProvider`.
- **`ioiti-ui/react-router`**: `RouterRoot`, `RouterAppShell`, `RouterLink`.
- **`ioiti-ui/vite`**: `ioiti()`, the pre-paint script in the pages, no font as a `data:` URI, one React.
- **The gallery** (`npm run gallery`) and **the starter template** (`templates/app`).

[Unreleased]: https://github.com/IOITI/ioiti-ui/compare/v1.20.0...main
[1.20.0]: https://github.com/IOITI/ioiti-ui/releases/tag/v1.20.0
[1.19.0]: https://github.com/IOITI/ioiti-ui/releases/tag/v1.19.0
[1.18.0]: https://github.com/IOITI/ioiti-ui/releases/tag/v1.18.0
[1.17.1]: https://github.com/IOITI/ioiti-ui/releases/tag/v1.17.1
[1.17.0]: https://github.com/IOITI/ioiti-ui/releases/tag/v1.17.0
[1.16.1]: https://github.com/IOITI/ioiti-ui/releases/tag/v1.16.1
[1.16.0]: https://github.com/IOITI/ioiti-ui/releases/tag/v1.16.0
[1.15.0]: https://github.com/IOITI/ioiti-ui/releases/tag/v1.15.0
[1.14.0]: https://github.com/IOITI/ioiti-ui/releases/tag/v1.14.0
[1.13.0]: https://github.com/IOITI/ioiti-ui/releases/tag/v1.13.0
[1.12.0]: https://github.com/IOITI/ioiti-ui/releases/tag/v1.12.0
[1.11.0]: https://github.com/IOITI/ioiti-ui/releases/tag/v1.11.0
[1.10.0]: https://github.com/IOITI/ioiti-ui/releases/tag/v1.10.0
[1.9.0]: https://github.com/IOITI/ioiti-ui/releases/tag/v1.9.0
[1.9.0-rc.1]: https://github.com/IOITI/ioiti-ui/releases/tag/v1.9.0-rc.1
[1.8.0]: https://github.com/IOITI/ioiti-ui/releases/tag/v1.8.0
[1.7.0]: https://github.com/IOITI/ioiti-ui/releases/tag/v1.7.0
[1.6.0]: https://github.com/IOITI/ioiti-ui/releases/tag/v1.6.0
[1.5.0]: https://github.com/IOITI/ioiti-ui/releases/tag/v1.5.0
[1.4.0]: https://github.com/IOITI/ioiti-ui/releases/tag/v1.4.0
[1.3.0]: https://github.com/IOITI/ioiti-ui/releases/tag/v1.3.0
[1.2.1]: https://github.com/IOITI/ioiti-ui/releases/tag/v1.2.1
[1.2.0]: https://github.com/IOITI/ioiti-ui/releases/tag/v1.2.0
[1.1.0]: https://github.com/IOITI/ioiti-ui/releases/tag/v1.1.0
[1.0.0]: https://github.com/IOITI/ioiti-ui/releases/tag/v1.0.0
[1.0.0-rc.5]: https://github.com/IOITI/ioiti-ui/releases/tag/v1.0.0-rc.5
[1.0.0-rc.4]: https://github.com/IOITI/ioiti-ui/releases/tag/v1.0.0-rc.4
[1.0.0-rc.3]: https://github.com/IOITI/ioiti-ui/releases/tag/v1.0.0-rc.3
[1.0.0-rc.2]: https://github.com/IOITI/ioiti-ui/releases/tag/v1.0.0-rc.2
[1.0.0-rc.1]: https://github.com/IOITI/ioiti-ui/releases/tag/v1.0.0-rc.1
[0.32.0]: https://github.com/IOITI/ioiti-ui/releases/tag/v0.32.0
[0.31.0]: https://github.com/IOITI/ioiti-ui/releases/tag/v0.31.0
[0.30.0]: https://github.com/IOITI/ioiti-ui/releases/tag/v0.30.0
[0.29.0]: https://github.com/IOITI/ioiti-ui/releases/tag/v0.29.0
[0.28.0]: https://github.com/IOITI/ioiti-ui/releases/tag/v0.28.0
[0.27.0]: https://github.com/IOITI/ioiti-ui/releases/tag/v0.27.0
[0.26.0]: https://github.com/IOITI/ioiti-ui/releases/tag/v0.26.0
[0.25.0]: https://github.com/IOITI/ioiti-ui/releases/tag/v0.25.0
[0.24.0]: https://github.com/IOITI/ioiti-ui/releases/tag/v0.24.0
[0.23.2]: https://github.com/IOITI/ioiti-ui/releases/tag/v0.23.2
[0.23.1]: https://github.com/IOITI/ioiti-ui/releases/tag/v0.23.1
[0.23.0]: https://github.com/IOITI/ioiti-ui/releases/tag/v0.23.0
[0.22.0]: https://github.com/IOITI/ioiti-ui/releases/tag/v0.22.0
[0.21.0]: https://github.com/IOITI/ioiti-ui/releases/tag/v0.21.0
[0.20.3]: https://github.com/IOITI/ioiti-ui/releases/tag/v0.20.3
[0.20.2]: https://github.com/IOITI/ioiti-ui/releases/tag/v0.20.2
[0.20.1]: https://github.com/IOITI/ioiti-ui/releases/tag/v0.20.1
[0.20.0]: https://github.com/IOITI/ioiti-ui/releases/tag/v0.20.0
[0.19.0]: https://github.com/IOITI/ioiti-ui/releases/tag/v0.19.0
[0.18.1]: https://github.com/IOITI/ioiti-ui/releases/tag/v0.18.1
[0.18.0]: https://github.com/IOITI/ioiti-ui/releases/tag/v0.18.0
[0.17.0]: https://github.com/IOITI/ioiti-ui/releases/tag/v0.17.0
[0.16.0]: https://github.com/IOITI/ioiti-ui/releases/tag/v0.16.0
[0.15.0]: https://github.com/IOITI/ioiti-ui/releases/tag/v0.15.0
[0.14.1]: https://github.com/IOITI/ioiti-ui/releases/tag/v0.14.1
[0.14.0]: https://github.com/IOITI/ioiti-ui/releases/tag/v0.14.0
[0.13.1]: https://github.com/IOITI/ioiti-ui/releases/tag/v0.13.1
[0.13.0]: https://github.com/IOITI/ioiti-ui/releases/tag/v0.13.0
[0.12.0]: https://github.com/IOITI/ioiti-ui/releases/tag/v0.12.0
[0.11.1]: https://github.com/IOITI/ioiti-ui/releases/tag/v0.11.1
[0.11.0]: https://github.com/IOITI/ioiti-ui/releases/tag/v0.11.0
[0.10.0]: https://github.com/IOITI/ioiti-ui/releases/tag/v0.10.0
[0.9.0]: https://github.com/IOITI/ioiti-ui/releases/tag/v0.9.0
[0.8.0]: https://github.com/IOITI/ioiti-ui/releases/tag/v0.8.0
[0.7.0]: https://github.com/IOITI/ioiti-ui/releases/tag/v0.7.0
[0.6.0]: https://github.com/IOITI/ioiti-ui/releases/tag/v0.6.0
[0.5.4]: https://github.com/IOITI/ioiti-ui/releases/tag/v0.5.4
[0.5.3]: https://github.com/IOITI/ioiti-ui/releases/tag/v0.5.3
[0.5.2]: https://github.com/IOITI/ioiti-ui/releases/tag/v0.5.2
[0.5.1]: https://github.com/IOITI/ioiti-ui/releases/tag/v0.5.1
[0.5.0]: https://github.com/IOITI/ioiti-ui/releases/tag/v0.5.0
[0.4.6]: https://github.com/IOITI/ioiti-ui/releases/tag/v0.4.6
[0.4.5]: https://github.com/IOITI/ioiti-ui/releases/tag/v0.4.5
[0.4.4]: https://github.com/IOITI/ioiti-ui/releases/tag/v0.4.4
[0.4.3]: https://github.com/IOITI/ioiti-ui/releases/tag/v0.4.3
[0.4.2]: https://github.com/IOITI/ioiti-ui/releases/tag/v0.4.2
[0.4.1]: https://github.com/IOITI/ioiti-ui/releases/tag/v0.4.1
[0.4.0]: https://github.com/IOITI/ioiti-ui/releases/tag/v0.4.0
[0.3.0]: https://github.com/IOITI/ioiti-ui/releases/tag/v0.3.0
[0.2.1]: https://github.com/IOITI/ioiti-ui/releases/tag/v0.2.1
[0.2.0]: https://github.com/IOITI/ioiti-ui/releases/tag/v0.2.0
[0.1.0]: https://github.com/IOITI/ioiti-ui/releases/tag/v0.1.0
