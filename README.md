# ioiti-ui

[![CI](https://github.com/IOITI/ioiti-ui/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/IOITI/ioiti-ui/actions/workflows/ci.yml)
[![Version](https://img.shields.io/github/v/tag/IOITI/ioiti-ui?sort=semver&label=version)](https://github.com/IOITI/ioiti-ui/releases)
[![Licence](https://img.shields.io/badge/licence-MIT-blue)](LICENSE)
[![Gallery](https://img.shields.io/badge/gallery-every%20component-555)](https://ioiti.github.io/ioiti-ui/)

IOITI's design system: the design tokens, the React components and the application shell of WATA's admin
interface, as a package any application can install. React 19, Tailwind CSS 4, framer-motion, lucide-react.

- **Themes**: light and dark, each a full set of tokens; with them an accent (neutral, the design as it was,
  or violet, indigo, blue; or a grainy gradient: bloom, lagoon, aurora, dusk, golden hour) and a material (flat, or glass). The page
  follows the system until a theme is chosen, shows the application's accent and material until a person
  picks others, and is painted in its look from the first frame.
- **Motion**: calm and the same everywhere, framer-motion's springs and the stylesheets' curves alike. What stays
  goes to its new place, what opens comes from where it is, what the hand does is answered under it, what joins
  or leaves makes room, and each look moves as what it is made of. Reduced where the system asks.
- **211 components** (counting their parts): 49 of EasyUI's, reworked for the keyboard, screen readers,
  phones and a light theme; the blocks pages are made of (panels, tiles, tables, fields, charts, menus, inputs,
  a range of time, a tour); and the shell (sidebar, top bar, the trail of where a page is, keyboard shortcuts).
- **Checked**: every text colour is 4.5:1 on every surface of every look (72), one focus ring everywhere, links
  that open in another tab, nothing loaded from another origin (a strict Content-Security-Policy holds).

The gallery shows all of it, in every look: https://ioiti.github.io/ioiti-ui/ (`main`'s, published by CI once every
check passes), or `npm run gallery` (http://localhost:5180). A page per component, in 16 groups: its examples, the
code of each, its guidelines and its props; ⌘K finds a component, a part of one, or an example.

## Start a new application

```bash
npx degit IOITI/ioiti-ui/templates/app#v1.19.0 my-app
cd my-app && npm install && npm run dev
```

The template has a sign-in page, the shell with its menu, a dashboard, a list the server pages and a record with an
action, on React Router and TanStack Query (a made-up server to replace).
`templates/app/README.md` says what to change first.

## Add it to an application

```bash
npm install github:IOITI/ioiti-ui#v1.19.0 react react-dom framer-motion react-router
npm install -D tailwindcss@4.3.3 @tailwindcss/vite@4.3.3 vite @vitejs/plugin-react
```

React and React DOM 19.3 at least: the shell changes pages with React's `ViewTransition`.

**One line of CSS** brings Tailwind CSS and the design (tokens, fonts, base rules, focus ring). It replaces
`@import "tailwindcss"`: never import both.

```css
/* src/index.css */
@import "ioiti-ui/styles.css";
```

An application that imports Tailwind with options of its own imports `ioiti-ui/design.css` after it instead.

**The Vite plugin** writes the pre-paint theme script beside the pages and its tag first in `<head>`, under the
application's own key, with its accent and material if it gives them (below); keeps the fonts out of `data:`
URIs; makes one React and one framer-motion of a `file:` link.

```ts
// vite.config.ts
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { ioiti } from 'ioiti-ui/vite'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss(), ioiti({ themeStorageKey: 'my-app.theme' })],
})
```

**Around the pages**: `IoitiProvider` (the theme, the animations as the system asks, the application's name
in every tab's title), and with React Router, `RouterRoot` (the router's links for every component, the
toasts) and `RouterAppShell` (the shell).

```tsx
// src/main.tsx
createRoot(document.getElementById('root')!).render(
  // onError: every error a page shows in place of itself, told once, for the application's error tracker.
  <IoitiProvider appName="My App" onError={reportError}>
    <RouterProvider router={router} />
  </IoitiProvider>,
)

// src/router.tsx
import { NotFoundPage } from 'ioiti-ui'
import { RouterAppShell, RouterErrorPage, RouterRoot } from 'ioiti-ui/react-router'

export const router = createBrowserRouter([
  {
    element: <RouterRoot />,
    errorElement: <RouterErrorPage />, // the last resort, outside the shell
    children: [
      { path: '/login', element: <LoginPage /> },
      {
        element: <RouterAppShell menu={MENU} appDetail="v1.0.0" />,
        children: [
          {
            // A page that fails to load or to draw shows what went wrong in the shell, which stays.
            errorElement: <RouterErrorPage />,
            children: [
              { index: true, element: <HomePage /> },
              { path: 'orders', element: <OrdersPage /> },
              { path: '*', element: <NotFoundPage /> },
            ],
          },
        ],
      },
    ],
  },
])
```

```tsx
// src/menu.tsx: the sidebar lists it, the top bar's trail says where a page stands in it
export const MENU: Menu = {
  sections: ['Work', 'Settings'],
  entries: [
    { id: 'home', path: '/', label: 'Dashboard', section: 'Work', icon: <LayoutDashboard /> },
    { id: 'orders', path: '/orders', label: 'Orders', section: 'Work', icon: <Receipt /> },
    { id: 'settings', path: '/settings', label: 'Settings', section: 'Settings', icon: <Settings /> },
  ],
}
// A section can be said more of: { id: 'Main', title: false } (no heading), { id: 'Tools', foldable: true }
// (folded under its heading until the reader unfolds it); trailSections: false leaves sections out of the trail.

// a page
export function OrdersPage() {
  return (
    <>
      <PageHeader title="Orders" description="Every order, newest first." actions={<ButtonLink href="/orders/new">New order</ButtonLink>} />
      <KpiGrid>…</KpiGrid>
      <Panel title="Open" density="compact">
        <Table aria-label="Open orders">…</Table>
      </Panel>
    </>
  )
}
```

What a page shows is kept in its address, so that a reload, the browser's Back or a link sent shows the same: a tab,
a range of days, a table's search, filters, sort and page. Each is read from the query at each render and written
back, its default not written:

```tsx
import { param } from 'ioiti-ui'
import { useAddressParam, useAddressRange, useAddressTable } from 'ioiti-ui/react-router'

const STATUS = param.oneOf(['open', 'closed', 'all'], 'open')

const [status, setStatus, hrefOf] = useAddressParam('status', STATUS)   // ?status=closed
const [range, setRange] = useAddressRange()                              // ?period=30, ?period=2026-10-01..2026-10-31
const table = useAddressTable({ filters: ['state'], pageSize: 20 })      // ?q=…&state=late&sort=amount&order=asc&page=3

<Tabs tabs={TABS.map((tab) => ({ ...tab, href: hrefOf(tab.id) }))} value={status} onChange={setStatus} renderContent={false} />
<DateRangeFilter value={range} onChange={setRange} />
<AdvancedDataTable state={table.state} onStateChange={table.onStateChange} … />   // the server asked by table.asked
```

Without React Router, give `AppShell` the address (`pathname`) and `LinkProvider` your router's link
(`component`, a link that takes `href`) and navigation (`navigate`).

On a phone (under 768 px), the shell is the top bar, and a drawer for the menu. Given `phoneBar`, it is one bar at the
foot of the page, under the thumb, in place of both: where the page is, a step back, the states (`topBarChips`), and the
whole menu once it is pressed or drawn up. What opens from it opens in it. A wider window is the same with or without it.

```tsx
<RouterAppShell
  menu={MENU}
  topBarEnd={<><Notifications /><UserMenu name={me.name} /></>}
  phoneBar={{
    end: <Notifications />,                  // beside the page's name, always in sight
    menuEnd: <UserMenu name={me.name} />,    // at the head of the menu: the whole topBarEnd by default
    onSearch: () => setSearching(true),      // "Go to a page…", in the menu
  }}
/>
```

The page then takes the whole screen of a phone: the window scrolls it, and the browser draws it under the clock and under
its own bar. What an application holds to the foot of a page or of the window (`sticky`, `fixed`) adds
`var(--phone-bar-room, 0px)` to its `bottom`; fix nothing as wide as the window along its top or its foot, whose colour
Safari would paint there in place of the page.

## Data a page fetches, and what it does

A page's data is shown by `QueryState`, given its query as it is (TanStack Query's `useQuery`, or anything of its
shape): the skeleton while nothing has arrived, the failure said (with "Try again"), an earlier answer dimmed and said
busy while the next comes, and the data handed to its children, typed. Several queries are one `queries`. An action's
failure is `ErrorText`'s `error` under its button, or `ConfirmAction`'s; how an error is said is written once, for the
application:

```tsx
<IoitiProvider describeError={(error) => (isConflict(error) ? 'Saved by someone else meanwhile: open it again.' : undefined)}>
```

```tsx
const orders = useQuery({ queryKey: ['orders', page], queryFn, placeholderData: keepPreviousData })

<QueryState query={orders} empty={<EmptyState title="No order yet" />}>
  {(rows) => <OrdersTable rows={rows} />}
</QueryState>
```

`ioiti-ui/react-query` is what needs TanStack Query itself (an optional peer, installed by the application that uses
the entry): `useAction`, its `useMutation` with the same options and result, that asks again the queries it changed
before it is done, says so in a toast, and never fails in silence (a toast, or `failure: 'inline'` where the page draws
its error). A refusal because the data changed meanwhile reads its newer version again: `invalidatesOnFailure`, the
queries or a function of the error.

```tsx
import { useAction } from 'ioiti-ui/react-query'

const save = useAction({
  mutationFn: api.save,
  invalidates: [['orders']],
  success: { title: 'Order saved' },
})
<Button pending={save.isPending} onClick={() => save.mutate(order)}>Save</Button>
```

A server's events (`text/event-stream`) are heard with `useEventStream`: each named event handed its data parsed,
`connected` while the stream is there, and `onReconnect` once it is back after a cut, to read again what was missed:

```tsx
const { connected } = useEventStream<{ quote: Quote }>(`/api/assets/${id}/live`, { quote: (quote) => draw(quote) }, {
  onReconnect: () => void queryClient.invalidateQueries({ queryKey: ['bars', id] }),
})
```

## Code editors

`ioiti-ui/code` is an entry of its own: `CodeEditor` and `DiffEditor`, on CodeMirror 6, in the design's code
colours. An application that never imports it never bundles CodeMirror, nor installs it: its packages are
optional peers of ioiti-ui, installed by the application that uses the entry:

```bash
npm install @codemirror/state @codemirror/view @codemirror/commands @codemirror/language @codemirror/lint \
  @codemirror/search @codemirror/merge @codemirror/legacy-modes @codemirror/lang-yaml @codemirror/lang-json \
  @codemirror/lang-markdown @lezer/highlight
```

```tsx
import { CodeEditor, DiffEditor } from 'ioiti-ui/code'

<CodeEditor label="Rule file" language="toml" value={toml} onChange={setToml} onSave={save} diagnostics={problems} />
<DiffEditor label="Rule file" language="toml" original={saved} modified={toml} onChange={setToml} onSave={save} diagnostics={problems} />
```

Each language (`toml`, `yaml`, `json`, `markdown`, `python`) is loaded the first time an editor shows it: a
chunk of its own. Load the entry itself lazily (`React.lazy`) to keep it out of the first page. Code to read
only stays a `CodeBlock` (toml, yaml, python and diffs too); a process's output, a `LogViewer`.

## Candlestick charts

`ioiti-ui/candles` is an entry of its own: `CandlestickChart`, prices over time a candle a bar, drawn by
Lightweight Charts 5 in the design's chart colours. An application that never imports it never bundles the
library, nor installs it: it is an optional peer of ioiti-ui, installed by the application that uses the entry:

```bash
npm install lightweight-charts
```

```tsx
import { CandlestickChart } from 'ioiti-ui/candles'

<CandlestickChart aria-label="Acme shares" data={bars} timeZone="America/New_York" markers={trades} live={quotes} />
```

The moments are written on the clock of the data's time zone (`timeZone`, the market's), wherever the page is read. The
bars that move (`live`) are drawn as they come, without the page being drawn again. The library's licence asks the page
that shows it for its notice and a link to TradingView: the chart carries both, the notice under its plot and the link
as the logo on it, and the application has nothing to add.

In an application's tests, jsdom has no canvas for the library to draw on: a test puts a stand-in in its place
(`vi.mock('lightweight-charts', …)`). The package imports the library, and Vitest leaves a package's imports to Node, which
knows no mock, unless told to load the chart itself:

```ts
// vite.config.ts
test: { environment: 'jsdom', server: { deps: { inline: [/ioiti-ui\/dist\/candles/] } } },
```

## Themes

Three choices, each with the others: light or dark, an accent, a material. Neutral and flat are the design as
it was, and the default.

- **An accent** colours what is chosen, current or primary (a filled button, a checked box, a switch on, the
  day picked, the page in the menu, a progress), links, the focus ring and one-series charts: `violet`,
  `indigo`, `blue`, `bloom`, `lagoon`, `aurora`, `dusk` or `golden` (Golden hour). The tones of gain, loss and
  warning keep their colours. The last five are grainy gradients: a colour of their own on all of these, the
  gradient itself under a grain on a filled button and the application's mark, and with glass three washes as
  the backdrop. Bloom is a printed flyer (orchid; lilac, pink, tangerine), Lagoon a sea (cerulean; periwinkle,
  sky, aqua), Aurora the northern lights (fuchsia; sky, violet, magenta), Dusk the sky after sunset (slate
  violet; lavender, mauve, peach), Golden hour the light before it (dusky rose; gold, apricot, rose).
- **The glass material** turns the sidebar and the top bar, the panels and cards, and what floats over the page
  (popovers, menus, dialogs, toasts, tooltips) to glass, over a still backdrop of colour washes. Only what
  floats is blurred; fields, rows and buttons stay solid.

The application gives its own to the Vite plugin, shown from the first paint:

```ts
ioiti({ themeStorageKey: 'my-app.theme', accent: 'violet', material: 'glass' })
```

`LookPicker`, beside the theme's button, lets each person pick another, kept in their browser under the
application's key; without it, every person sees the application's.

```tsx
<RouterAppShell menu={MENU} topBarEnd={<><LookPicker /><ThemeToggle /></>} />
```

Or in the menu of the account, with the theme: `UserMenu`'s `appearance` (`useAppearanceItems()` for a menu of
the application's own).

```tsx
<RouterAppShell menu={MENU} topBarEnd={<UserMenu name={me.name} appearance onSignOut={signOut} />} />
```

An application's own classes follow them the way the components do: `accent:` and `glass:` variants (on
`data-accent` and `data-material` of `<html>`), the accent's tokens (`bg-brand`, `text-brand-foreground`,
`bg-brand-soft`, `text-brand-text`; for a filled, primary control, `bg-(image:--brand-fill)` and
`text-brand-fill-foreground` after them, the accent's gradient where it has one) and the glass's utilities
(`glass-bar`, `glass-card`, `glass-float`, and `glass-opens` beside it on what opens). `useTheme()` says what is shown
(`theme`, `accent`, `material`).

## Motion

On by default, and reduced where the system asks: movement goes, fades stay, the loops of spinners stop.

- **A change of page** (`AppShell`) brings the new page from where it stands beside the one left: from below or above, as
  in the menu; from the right for a page under it, or for a neighbour its link names (`rel="next"`, `rel="prev"`: from
  the left). The sidebar and the top bar stay as they are, and in use. It is React 19.3's `ViewTransition`, which React
  Router's changes of page start (with another router, give `AppShell` the new `pathname` in a React transition). A
  change of the query alone, Back and Forward, and a browser without view transitions change the page at once.
- **A row opens its page**: the name pressed grows into the title of its page, where both say the same words, and stands
  there while the record loads (a `PageHeader` without its `title`). Name the link as its page is named, with
  `TextLink variant="hover"`. Back gives the page back where it was left, the row marked and its link in focus.
- **A change of look** (a theme, an accent, a material) is one cross-fade of the whole page.
- **What opens** (dialogs, popovers, menus, toasts) moves as its look is made: flat, it grows from what opened it; glass
  comes forward, a light going once along its edge; a sticker is put down, turning, and peeled off; print is stamped.
  It leaves quicker than it came.
- **What stays goes to its new place**: a chart whose data moves on, a `Badge` whose state changes (`done` draws its
  check), the box of a `Tabs`, a `TabPanel` or a `Dialog` whose content is taller. A message, a row opened, a part folded
  make room as they unfold.
- **What joins or leaves makes room**: a value of a `MultiSelect`, a file, a filter, a notification, an agent's step. The
  page has the list as it is now from the first moment; only its drawing takes time.
- **The parts of one thing change together**: a button's words and its width, a slider sent elsewhere, a palette's edge at
  each letter, a skeleton and what comes in its place, a chart that loses a series, a count's digits, one hint after
  another, the sidebar as it folds, the steps of a sign-in (`AuthLayout step`).
- **Work that ends in front of the reader** (`WorkState`) fills its bar, draws its check and opens to what it leaves.
- **What changes by itself** says so once. Given `live`, a `TableBody` or a `DataTable` marks the row that comes for a
  moment as the others glide to their place, and a `LiveList` does the same for a list. The tiles of a `QueryState` that
  polls (`every`), `AnimatedNumber` and `SignedValue animate` move the digits that changed alone.
- **Whether it is live**: a `Freshness` beats once for each answer of the server; `QueryState every={5_000}` mutes the
  figures it holds once the answers stop.
- **The part of a page a link leads to** (`#part`) is outlined for a moment by `AppShell`; `landOn(element)` does the
  same for a row an action made, or a field to correct.
- **An action that is done**: `<Button pending={save.isPending} done={save.isSuccess} doneText="Saved">` draws its check.
- **What is held**: a `SortableList` put in order by its grips or the arrows; a stretch dragged across a `LineChart`
  (`span`), which a `ChartGroup` shows in all its charts, the moment read with it; a toast pushed away.
- **A row removed** (`useRemoval`) leaves at once, with the time to undo it; undone, it is back in its place, marked.
- **In markup of your own**: `Fold` for what a button unfolds, `Views` for one view in place of another, `ItemList` for a
  list one adds to, `FollowEnd` for text followed to its end as it is written.

An application's own motion takes the same: `motionTransitions` for framer-motion, `motionEntrances` for a layer of its
own (`<motion.div {...motionEntrances.floating('bottom')}>`), `ease-soft`, `ease-fast` and `ease-exit` for its classes,
`motion-safe:` for what moves. An entrance is the look's shown as it is called: call it where the layer is drawn, and
give the layer `glass-float glass-opens` for what its look draws as it comes. `IoitiProvider`'s `reducedMotion` reduces
it everywhere (`always`) or nowhere (`never`). A layer an application fixes over its pages takes `over-page` on
its container: a change of page would cover it otherwise while it plays. It names the layer only then, as a
view-transition name at rest would take the blur of its glass away.

## Languages and formats

English as Britain writes it by default (`en-GB`); French beside it, an entry of its own that an application speaking
English never bundles:

```tsx
import { IoitiProvider } from 'ioiti-ui'
import { fr } from 'ioiti-ui/locales/fr'

// index.html: <html lang="fr">
<IoitiProvider locale="fr-FR" messages={fr}>
```

- **The locale writes**: numbers, amounts and percentages (separators, the sign's place, the space before %), dates
  and months, the clock (24 or 12 hours), and the day the calendars' weeks start on. `weekStartsOn` and `hourCycle`
  on the provider say otherwise.
- **The catalogue speaks**: the package's words, by namespace. An application gives some of its own over a language's
  (`mergeMessages(fr, { date: { … } })`), and a component's own prop (a `placeholder`, a `title`) wins over both.
- **An application's own components** take the same: `useFormat()` (the formats the package exports, in English, by
  name: `formatMoney`, `formatDateTime`…, in the provider's locale), `useLocale()`, `useMessages()`, and
  `parseLocaleNumber` for a number typed.

## The rules of the design

- **Two values for every colour.** A class that names a colour has its dark value beside it
  (`text-neutral-600 dark:text-neutral-400`), or goes through a token that has both (`text-muted-foreground`).
- **Text is 4.5:1** on every surface of every look, glass over its backdrop's strongest colours and a grain at
  its strongest speck included, checked by the tests (the gallery's Colours page has the tables). One pair of
  the original palette is under: dark `--text-subtle` on a hovered surface (4.44:1).
- **The accent after the neutral classes, glass by role**: what is chosen or primary keeps its classes and adds
  `accent:` ones; a surface adds `glass-bar`, `glass-card` or `glass-float`. With neutral and flat, nothing
  changes.
- **One focus ring**, the stylesheet's, on everything that takes the keyboard's focus but a field that takes text,
  whose caret and border show it.
- **What leads somewhere is a link** (`ButtonLink`, `TextLink`, `href` on menu entries, tabs and actions);
  only actions are buttons.
- **A `Hint`, not a `title`**, for what a control means or why it is disabled: shown on hover, on keyboard
  focus and on a tap, and read by screen readers.
- **One dialog at a time**, drawn in the document's body, keeping the focus.
- **Colour is never alone**: a status has its word (`StatusBadge`), a change its sign (`SignedValue`).

The gallery's Foundations pages say more, with the reasons.

## For the agents that write an application

An application's pages are often written by an agent, which reads what is in the repository, not the gallery. The
package brings its guide with it, and a command writes what an agent needs first into the application's `AGENTS.md`:

```bash
npx ioiti-ui guide            # AGENTS.md: the rules above, every component and when it is the one to use
npx ioiti-ui guide --check    # fails where that block is missing or another version's: for CI
```

- **The block** stands between two marks, in place of the one the file held, and nothing outside them changes. It is
  the installed version's: written again after an update (`--check` says when). A file elsewhere is named
  (`npx ioiti-ui guide ../AGENTS.md`), and the block then names the guide from there.
- **The guide** is `node_modules/ioiti-ui/dist/guide/`: `components/<Name>.md` for each component (its guidelines,
  its props, its examples), `examples/` for the code of each example, as the gallery shows it. Tailwind does not read
  it: a class named there is no class of the application.
- The starter template has both: `AGENTS.md` with the block, and `npm run check` holding it.

What was written before the guide was read is found by another command, which changes nothing:

```bash
npx ioiti-ui doctor                     # what the application wrote by hand that the package has, under src/
npx ioiti-ui doctor --update-baseline   # ioiti-doctor.json: what is there today is held, nothing more let in
npx ioiti-ui doctor --check             # fails on drift the baseline does not hold: for CI
```

- **Drift** is the package's for sure: a `<table>` in the classes of a `Table` (it names the density that draws
  it), a grid of tiles in a `KpiGrid`'s, a bar of controls in a `FilterBar`'s, parts side by side in `Columns`', a
  `title` where a `Hint` says it. **Advice** may be: a `<dl>`, buttons pressed one at a time, a colour in a class
  without its other theme's beside it, a query's states given to `QueryState` one by one, an earlier answer dimmed by
  hand, an action's error drawn by hand, a page standing itself in a column of its own. Each with its file and its line, and the
  guide's file to read.
- **The baseline** only shrinks: `--update-baseline` brings it down to what is left and takes nothing in, and
  `--check` fails as well where it holds more than there is. What is by hand on purpose says so on the line above:
  `// ioiti-ui: by hand, <why>`.
- It reads the code with the application's own TypeScript, its tests left out.

And what is plainly a component, it writes as one:

```bash
npx ioiti-ui doctor --fix --dry-run     # what it would rewrite, and what it would leave by hand, with why
npx ioiti-ui doctor --fix               # rewritten in place, the formatting kept
```

- **Nothing moves.** A `<table>` in a density's classes becomes a `Table` in that density, and each part keeps as its
  own `className` the classes the density does not give (a tighter padding, a stronger line, a `min-w-[44rem]`); a cell
  on the right in digits of one width becomes `numeric`. A `div` that only let the table scroll goes, the `Table`
  bringing its frame, and what else it carried is the `wrapperClassName`. A grid in a `KpiGrid`'s classes becomes one,
  a row of controls in a `FilterBar`'s a `FilterBar` (its group's name its `label`), a grid in `Columns`' a `Columns`.
  What a `Table` adds is what it is for: a positioned frame that is a stop of the keyboard while it scrolls, a `scope`
  on each heading.
- **What it leaves by hand, it says**: a class all built by an expression, a row drawn by another component, a frame
  that holds more than the table or scrolls down, a table in no density's classes.

## Content-Security-Policy

The package loads nothing from another origin and needs no inline script. A strict policy suits an
application made with it:

```text
default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'
```

`style-src` needs `'unsafe-inline'`: the animations set inline styles, and the code editors (`ioiti-ui/code`)
write their own style sheet when they appear. They draw no mark as a `data:` image.

## Browser support

The browsers Tailwind CSS 4 is made for, and later: **Safari 16.4**, **Chrome and Edge 111**, **Firefox 128**. A
browser without view transitions changes a page and a look at once instead of in a cross-fade; nothing else differs.
CI loads every page of the gallery in Chromium, and a set of them in Firefox and WebKit, at every change.

## Node

An application builds with **Node.js 22.12** or later (the Vite plugin runs there, as Vite 8 does); the package
itself is worked on with Node.js 24 (`.nvmrc`). CI checks the package on both.

## Versions and stability

- **A version is a git tag**, installed as `github:IOITI/ioiti-ui#v1.19.0`. Its notes are in `CHANGELOG.md` and on
  its GitHub Release: what is added, changed, deprecated, removed and fixed, and under **Upgrading** what an
  application does about it.
- **Semantic versioning, from 1.0** (`docs/stability.md`: what is public, what is not). A patch fixes, a minor adds
  and may deprecate, a major removes. Nothing changes at once: an API renamed or reshaped keeps its old name working
  through one minor version at least, which says it is deprecated (a warning in the console, once, in development
  only), and a line of the CHANGELOG's Deprecated says what replaces it; a major removes it. 1.0 removed what 0.29.0 to
  0.31.0 deprecated.
- **The codemod rewrites what is deprecated or removed**, in an application's code, with its own TypeScript: from 0.x
  to 1.0, run it first.

  ```bash
  npx ioiti-ui-codemod --dry-run    # what it would rewrite, under src/
  npx ioiti-ui-codemod              # rewritten; what it cannot rewrite for sure, said with its file and line
  ```

## Working on it

Node.js 24 (`nvm use`).

```bash
npm ci
npm run gallery          # the gallery on the source, http://localhost:5180
npm run lint             # oxlint, scripts/check-source.mjs, scripts/check-docs.mjs, the props
npm run typecheck
npm test                 # Vitest and Testing Library, jsdom
npm run build            # dist/
npm run build:gallery    # the gallery on dist/
npm run check:package    # the package as a release packs it, installed into the template, built, read and weighed
npm run e2e              # the gallery built, in Chromium: every page, axe with CSS, the keyboard, motion
npm run dev              # dist/ kept built, for an application on a file: link
```

`CONTRIBUTING.md` says how a change is made and proposed; `AGENTS.md` holds the conventions of the code;
`docs/easyui-changes.md` what was changed in EasyUI's components and how to add one; `docs/releasing.md` how a
version is made; `docs/fidelity.md` how the design is held to the original; `docs/provenance.md` where everything
comes from. A flaw that puts an application at risk is reported privately (`SECURITY.md`).

## Licences

MIT (`LICENSE`). The components of EasyUI keep their MIT licence, and the fonts their SIL Open Font License:
`THIRD-PARTY-NOTICES.md`.
