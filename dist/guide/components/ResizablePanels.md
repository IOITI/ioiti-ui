# ResizablePanels

Panels side by side or one over the other, each sized by the handle between them: dragged, or with the arrow keys once it has the focus.

**You provide** `ResizablePanels` with a height (`className="h-72"`), `direction` (`horizontal` · `vertical`), `stackBelow` (a width in px under which they go one under the other), `onSizesChange(sizes)`; as children `ResizablePanel`, `ResizableHandle`, `ResizablePanel`…, each panel with `defaultSize` (a share in percent, all making 100), `minSize`, `maxSize`, `collapsible`, `label` (what its handle resizes); a handle's own `label`.

```tsx
<ResizablePanels stackBelow={640} className="h-72 rounded-xl border border-border">
  <ResizablePanel defaultSize={22} minSize={15} maxSize={40} label="the list">…</ResizablePanel>
  <ResizableHandle />
  <ResizablePanel defaultSize={48} minSize={25} label="the editor">…</ResizablePanel>
  <ResizableHandle />
  <ResizablePanel defaultSize={30} minSize={20} collapsible label="the preview">…</ResizablePanel>
</ResizablePanels>
```

- A double click on a handle puts the first sizes back.
- The handle is a 1px line in `border`, `border-hover` under the pointer, `brand` while dragged under an accent. A panel's content scrolls inside it.
- Under `stackBelow` the handles go and the panels stack, each at its own height.
- Dragged, a panel is under the hand; a key or a double click sends it to its size.

## Accessibility

Each handle is a stop of the keyboard: a separator named after the panel before it ("Resize the editor", from its `label`), which says that panel's share, in percent, and its bounds.

| Key | What it does |
|---|---|
| →, ← | Side by side: the handle 2% to the right, or to the left; 10% with Shift |
| ↓, ↑ | One over the other: the handle 2% down, or up; 10% with Shift |
| Home, End | The panel before it at its smallest, at its largest |
| Enter | Folds a `collapsible` panel beside it away, and back |

## Import

```tsx
import { ResizablePanels, ResizablePanel, ResizableHandle } from 'ioiti-ui'
```

## Props

### ResizablePanels

| Prop | Type | Default | What it does |
|---|---|---|---|
| `direction` | `horizontal` · `vertical` | `'horizontal'` | Side by side (`horizontal`) or one over the other (`vertical`). |
| `onSizesChange` | `(sizes: number[]) => void` |  | Every panel's share, in percent, once a handle has moved them. |
| `stackBelow` | `number` |  | Under this width (in pixels), the panels go one under the other and the handles go. |
| `className` | `string` |  |  |
| `children` | `ReactNode` | required | ResizablePanel, ResizableHandle, ResizablePanel… |

### ResizablePanel

| Prop | Type | Default | What it does |
|---|---|---|---|
| `defaultSize` | `number` | required | Its share of the room at first, in percent: the shares of all the panels make 100. |
| `minSize` | `number` |  | The least share it keeps, in percent (unless collapsed). |
| `maxSize` | `number` |  |  |
| `collapsible` | `boolean` |  | Enter on a handle beside it folds it away, and back. |
| `label` | `string` |  | Its name, for the handle that resizes it ("the editor": "Resize the editor"), and for its frame where it scrolls ("Panel" in the provider's language otherwise). |
| `className` | `string` |  |  |
| `children` | `ReactNode` |  |  |

### ResizableHandle

| Prop | Type | Default | What it does |
|---|---|---|---|
| `label` | `string` |  | What it resizes, for a screen reader: "Resize the editor". By default, in the provider's language, "Resize" and the panel before it's `label` ("the editor"), or "Resize" alone. |

## Examples

Each is a file, written as an application would write it.

- **Side by side** (`../examples/layout/resizable-panels/side-by-side.tsx`): Each panel sized by the handle between them: dragged, or with the arrow keys once it has the focus (Shift for more, Home and End, Enter folds the preview away, a double click back). Under 640 px, one under the other.
- **One over the other** (`../examples/layout/resizable-panels/one-over-the-other.tsx`): direction="vertical": a query over its results. onSizesChange tells the shares once a handle has moved them, to keep them.
