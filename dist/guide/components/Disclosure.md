# Disclosure

More, shown on demand: the figures of a chart as a table, the details of a request, what a setting does. It is the browser's own `<details>`, so find in the page opens it on what it finds.

**You provide** `summary` (what it holds, in a few words), the content as `children`; `variant` (`plain` in the flow of a page · `boxed` in a border of its own); `defaultOpen`, or `open` with `onOpenChange`.

```tsx
<Disclosure variant="boxed" summary="The figures as a table" defaultOpen>
  <DescriptionList compressed numeric items={figures} />
</Disclosure>
```

- The summary in `text-secondary` (`text-primary` on hover) after a chevron that turns; the box `border`, `radius-xl`.
- It unfolds in 300 ms and folds away in 150, as every part that opens does, what is below making room. Where motion is reduced, it only fades.
- For a list of sections, one open at a time, use `Accordion`.

## Accessibility

The browser's own `<details>`: its summary is a button that says whether it is open, which Enter or Space opens and closes.

## Import

```tsx
import { Disclosure } from 'ioiti-ui'
```

## Props

### Disclosure

| Prop | Type | Default | What it does |
|---|---|---|---|
| `summary` | `ReactNode` | required | What it holds, in a few words: always shown. |
| `children` | `ReactNode` | required |  |
| `open` | `boolean` |  |  |
| `defaultOpen` | `boolean` | `false` |  |
| `onOpenChange` | `(open: boolean) => void` |  |  |
| `variant` | `plain` · `boxed` | `'plain'` | `plain` in the flow of a page; `boxed` in a border of its own. |
| `className` | `string` |  |  |

## Examples

Each is a file, written as an application would write it.

- **In the flow of a page** (`../examples/layout/disclosure/plain.tsx`): More, shown on demand: what a setting does, the details of a request. The browser’s own: find in the page opens it on what it finds.
- **Boxed** (`../examples/layout/disclosure/boxed.tsx`): variant="boxed", in a border of its own: the figures of a chart as a table, under it. Its height follows what it holds.
- **Opened from outside** (`../examples/layout/disclosure/controlled.tsx`): open and onOpenChange: a link elsewhere on the page opens it, and its state is the page’s to keep.
