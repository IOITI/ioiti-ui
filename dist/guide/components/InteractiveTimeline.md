# InteractiveTimeline

What happened to something, step by step, with its moments and figures: an order placed, paid, packed and sent; a release built and deployed.

**You provide** `items` (`[{ id, title, timestamp, status, statusLabel?, description?, metrics?, author?, tag?, commitHash? }]`), `status` being `completed` · `in-progress` · `pending` · `failed` · `warning`; `label` (whose steps they are, for a screen reader); `defaultExpandedIds`, `defaultSelectedId`, `onItemSelect`; `collapsible` (on by default).

```tsx
<InteractiveTimeline label="Order 2026-0042" defaultExpandedIds={['packed']} items={[
  { id: 'paid', title: 'Paid', timestamp: '26 Oct, 09:13', status: 'completed', metrics: [{ label: 'Amount', value: '1,840.00 €' }] },
  { id: 'packed', title: 'Being packed', timestamp: '26 Oct, 10:40', status: 'in-progress', statusLabel: 'Now', description: 'Three boxes.' },
]} />
```

- A step opens on its description, figures and author; one with only a title and a time has nothing to open. A badge shows only with `statusLabel`.
- What is done and under way is blue, the accent's `brand` where one is chosen; a failed step red, a warning amber; the line fills down to the step under way.
- For a version history to restore from, use `RecoveryLedger`; for an assistant's steps, `AIAgentActivity`.
- A step that ends in front of the reader draws its check, and its colour fades to the next.

## Import

```tsx
import { InteractiveTimeline } from 'ioiti-ui'
```

## Props

### InteractiveTimeline

| Prop | Type | Default | What it does |
|---|---|---|---|
| `items` | `TimelineItem[]` | required |  |
| `defaultSelectedId` | `string` |  |  |
| `defaultExpandedIds` | `string[]` |  | The items open at first (EasyUI opens the selected one alone). |
| `label` | `string` |  | What the list of items is called (whose moments they are). |
| `onItemSelect` | `(item: TimelineItem) => void` |  |  |
| `className` | `string` |  |  |
| `collapsible` | `boolean` | `true` |  |

And what a `<div>` takes.

## Examples

Each is a file, written as an application would write it.

- **What happened to an order** (`../examples/tables/interactive-timeline/order.tsx`): Step by step, with its moments and figures: a step opens on its description; one with only a title and a time has nothing to open.
- **Every status** (`../examples/tables/interactive-timeline/statuses.tsx`): Done and under way in blue (the accent’s colour), a warning amber, a failure red, what is to come grey; a badge only with statusLabel. A step can name who did it and its commit.
- **Always open** (`../examples/tables/interactive-timeline/open.tsx`): collapsible={false}: each step shows what it holds, nothing folds; for a short history read whole.
