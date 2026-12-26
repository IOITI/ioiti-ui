# Tabs

Views of one thing as tabs: one stop of the keyboard, whose arrows, Home and End move and choose; the background slides to the tab chosen.

**You provide** `label`, `tabs` (`[{ id, label, badge?, content?, href? }]`), `value` / `onChange`, or `defaultValue` (the tab shown first) and the tabs' own state; `renderContent` to draw the chosen tab's panel; `variant="pill"`. Where the page draws the view itself (`renderContent={false}`), a `TabPanel` around it: the same `tabs` and `value`, the view as `children`.

```tsx
<Tabs label="Orders by state" renderContent
  tabs={[{ id: 'open', label: 'Open', badge: 3, content: <OpenOrders /> }, { id: 'all', label: 'All', content: <AllOrders /> }]} />
```

```tsx
<Tabs label="Views of the order" renderContent={false} tabs={VIEWS} value={view} onChange={setView} />
<TabPanel tabs={VIEWS} value={view}>
  {view === 'lines' ? <Lines order={order} /> : <Summary order={order} />}
</TabPanel>
```

- The view chosen comes from its tab's side as the one before fades, and the box glides to its height. It is in the page at once: nothing waits for the other to leave.
- A tab whose view has an address (`?tab=`) is a link (`href`): it can be opened in another tab.
- Formerly `AnimatedTabs`, removed in 1.0: `npx ioiti-ui-codemod` rewrites it.

## Accessibility

Tabs that switch views are a tab list named by `label`, each tab said selected or not; with `renderContent`, or in a `TabPanel`, the view is a panel named by its tab, a stop of the keyboard after them. Tabs with an `href` are links instead, the one shown said current, each a stop of its own.

| Key | What it does |
|---|---|
| Tab | Onto the tab chosen; from it, into its panel |
| →, ← | The next tab, or the one before, chosen at once; past the last, the first again |
| Home, End | The first tab, the last |
| Enter | On a tab that is a link: follows it |

## Import

```tsx
import { Tabs, TabPanel } from 'ioiti-ui'
```

## Props

### Tabs

| Prop | Type | Default | What it does |
|---|---|---|---|
| `tabs` | `TabItem[]` | required |  |
| `value` | `string` |  | The id of the tab shown, held by the page (told of each change by `onChange`). |
| `defaultValue` | `string` |  | The id of the tab shown first, the tabs holding it then; the first tab by default. |
| `onChange` | `(tabId: string) => void` |  |  |
| `className` | `string` |  |  |
| `tabsContainerClassName` | `string` |  |  |
| `renderContent` | `boolean` | `true` |  |
| `layoutId` | `string` |  |  |
| `variant` | `default` · `glass` · `pill` | `'default'` | `default`, a row under a line; `pill`, a rounded track; `glass`, the same as `pill` (kept for EasyUI's). |
| `linkComponent` | `ElementType` |  | What draws a tab that has an `href`; the application's link (LinkProvider) by default, else `a`. |
| `label` | `string` |  | The tabs' name for a screen reader: "Views of the order". |

### TabPanel

| Prop | Type | Default | What it does |
|---|---|---|---|
| `tabs` | `readonly Pick<TabItem, 'id' \| 'label' \| 'href'>[]` | required | The tabs of the `Tabs` it is under, the same list: their order says which side a view comes from, their words name it. |
| `value` | `string` | required | The id of the tab shown. |
| `children` | `ReactNode` | required | The view of the tab shown, drawn by the page. |
| `className` | `string` |  | The classes of the box the view's parts are in: a page's column by default. |

## Examples

Each is a file, written as an application would write it.

- **Views of one thing** (`../examples/navigation/tabs/views.tsx`): A tablist and its panel, named by the tab shown: one stop of the keyboard, whose arrows, Home and End move and choose. A badge counts what a view holds.
- **Variants** (`../examples/navigation/tabs/variants.tsx`): default for a page’s views; pill, rounded, for a short choice over a chart or a list (glass is drawn as the pill). The background slides to the tab chosen.
- **Held by the page** (`../examples/navigation/tabs/controlled.tsx`): The page holds the tab shown (value, onChange): a button elsewhere can change it, and the page reads it. An icon before a name says what kind of view it is.
- **A view the page draws** (`../examples/navigation/tabs/panel.tsx`): renderContent={false}, and a TabPanel under the tabs, given the same list: the view comes from its tab’s side as the one before fades, and what is below makes room for its height.
- **Tabs with an address** (`../examples/navigation/tabs/links.tsx`): A view the address names (?view=) is a link: a plain click shows it in place, ⌘ or Ctrl opens it in another tab, which reads its view from the address.
- **More tabs than room** (`../examples/navigation/tabs/narrow.tsx`): Where they do not all fit (a phone, a side panel), the row scrolls sideways in itself, each name on one line; the tab cut at its end says there is more.
