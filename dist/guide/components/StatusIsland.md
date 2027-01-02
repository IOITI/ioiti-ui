# StatusIsland

A pill that keeps its place in the top bar and grows into an island over the page: what is live, everywhere.

**You provide** `label` (the pill's and the island's name), `compact` (what the pill shows), the island's content as `children`; `defaultState` or `state` with `onStateChange` (`collapsed` · `expanded`).

```tsx
<StatusIsland label="Today" compact={<span className="text-xs">3 orders · <SignedValue value={12.4} kind="percent" /></span>}>
  <div className="p-4 text-sm">3 orders, 4,210.00 €: 12.4 % more than last Monday.</div>
</StatusIsland>
```

- The pill is a button: pressed, the island grows from it over the page; a press outside closes it.
- The bar keeps its height: the pill stays in place and the island opens from its left edge, 22rem wide; on a phone, across the screen under the bar. Under glass both are `glass-float`.
- In the bar of a phone (the `end` of `AppShell`'s `phoneBar`), the pill is one of its controls and the island opens in the bar, what the pill shows staying beside its close button.
- Formerly `DynamicIsland`, removed in 1.0: `npx ioiti-ui-codemod` rewrites it.
- One message gives way to the next in a fade, the island gliding to its size.

## Accessibility

The pill is a button named by `label` and what it shows, which says whether the island is open; the island is a region named by `label`. Opened, the focus goes to its Close ("Close today"); closed, back to the pill. In the bar of a phone, the island is a dialog of that name, the page behind it out of use.

| Key | What it does |
|---|---|
| Enter, Space | On the pill: opens the island |
| Tab | Through the island's controls, then on through the page |
| Escape | Closes the island, the focus back on the pill |

## Import

```tsx
import { StatusIsland } from 'ioiti-ui'
```

## Props

### StatusIsland

| Prop | Type | Default | What it does |
|---|---|---|---|
| `compact` | `ReactNode` | required | What the pill shows, collapsed: the whole pill opens the island. |
| `children` | `ReactNode` | required | What the island shows, opened. |
| `label` | `string` | required | The name of the pill and of the opened island, for screen readers. |
| `defaultState` | `collapsed` · `expanded` |  |  |
| `state` | `collapsed` · `expanded` |  |  |
| `onStateChange` | `(state: StatusIslandState) => void` |  |  |
| `className` | `string` |  |  |

## Examples

Each is a file, written as an application would write it.

- **In a top bar** (`../examples/feedback/status-island/top-bar.tsx`): A pill that keeps its place in the top bar and grows into an island over the page: what is live, everywhere.
- **Opened by the page** (`../examples/feedback/status-island/controlled.tsx`): Collapsed or expanded from outside (state and onStateChange): the island takes the focus as it opens and gives it back to the pill.
