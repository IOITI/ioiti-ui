# Sheet

A sheet that slides in from a side of the page for a record or a form: over the page, or beside it; resizable; a child sheet beside its parent.

**You provide** `Sheet` around a `SheetTrigger` and a `SheetContent` (`side`, `size` `sm` · `md` · `lg`, `type="push"` to sit beside the page, `resizable`, `fullWidthBelow` for the whole of a narrow window, `showCloseButton={false}` without its close button), with `SheetHeader` (`SheetTitle`, `SheetDescription`), `SheetBody` (its parts each a `Section`, under its title) and `SheetFooter` (`SheetClose`, the primary `Button`).

```tsx
<Sheet>
  <SheetTrigger className={buttonClassName({ variant: 'outline', size: 'sm' })}>An order</SheetTrigger>
  <SheetContent resizable>
    <SheetHeader><SheetTitle>Order 2026-0042</SheetTitle></SheetHeader>
    <SheetBody>
      <Section title="Lines">…</Section>
      <Section title="Delivery">…</Section>
    </SheetBody>
    <SheetFooter><SheetClose>Cancel</SheetClose><Button size="sm">Send the invoice</Button></SheetFooter>
  </SheetContent>
</Sheet>
```

- One dialog at a time. It slides with `springSheet` and leaves with `easeExit`.
- A side sheet is 88 % of the window at most: a strip of the page stays, to see where it came from and to tap it away. A record that needs a phone's whole screen (a chart, a table) asks for it with `fullWidthBelow={640}`: under that width it is as wide as the window, and has no edge to resize it by.
- Its body scrolls under the header, which stays: scrolled, the body fades out under it, the fade as tall as the body has scrolled, up to 32 px (a mask, so on any surface, glass too). At rest, no fade.
- Formerly `Flysheet`, its parts `FlysheetTrigger`, `FlysheetContent` and the others, removed in 1.0: `npx ioiti-ui-codemod` rewrites them.
- One that pushes slides in as the page makes room for it.

## Accessibility

A modal dialog, named by its `SheetTitle` (or `aria-label`) and described by its `SheetDescription`; its trigger says it opens one, and whether it is open. As it opens, the focus goes to the sheet itself, its name read first, and as it closes, back to its trigger. One that leaves the page in use (`modal={false}`), or is pushed beside it (`type="push"`, a region of the page), takes the focus as it opens but keeps none: Tab goes in and out of it. A child over its parent leaves nothing of the parent in reach. Its body, while it scrolls and holds no control, is a stop of the keyboard named by its title; its resize handle a separator that says its width.

| Key | What it does |
|---|---|
| Tab, Shift+Tab | The next control in it, or the one before, round from its last to its first while it holds the page |
| Escape | Closes it; a list or a menu open in it closes first. Beside the page, while the focus is in it |
| ←, → | On its resize handle: the arrow toward the page widens it by 10 px, the other narrows it (50 px with Shift) |
| Home, End | On its resize handle: its narrowest, its widest |

## Import

```tsx
import { Sheet, SheetTrigger, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetBody, SheetFooter, SheetClose } from 'ioiti-ui'
```

## Props

### Sheet

| Prop | Type | Default | What it does |
|---|---|---|---|
| `open` | `boolean` |  |  |
| `defaultOpen` | `boolean` | `false` |  |
| `onOpenChange` | `(open: boolean, details?: { reason: SheetCloseReason }) => void` |  | With why it closed (`details.reason`). |
| `children` | `ReactNode` | required |  |

### SheetTrigger

It takes what a `<button>` takes.

### SheetContent

| Prop | Type | Default | What it does |
|---|---|---|---|
| `side` | `right` · `left` · `top` · `bottom` | `"right"` | The side it comes from. A child takes its parent's. |
| `size` | `SheetSize` | `"md"` | A side sheet's width: `sm` (22 rem), `md` (26 rem, EasyUI's) or `lg` (40 rem), or pixels. |
| `type` | `overlay` · `push` | `"overlay"` | `push` pushes the page aside (the body's margin) instead of covering it: a side sheet, from a window `pushMinWidth` wide; narrower, it is drawn over the page. Without a backdrop, it leaves the focus free. |
| `pushMinWidth` | `number` | `PUSH_MIN_WIDTH` | The window's width from which a `push` sheet pushes the page (1024 px). |
| `modal` | `boolean` | `true` | A backdrop, and the focus held in the sheet (true); false leaves the page in use. A child takes its parent's. |
| `closeOnOutsideClick` | `boolean` |  | A click outside closes the sheet: true when it is modal (on its backdrop), false otherwise. |
| `resizable` | `boolean` | `false` | A side sheet the reader may widen or narrow, by its inner edge or with the arrow keys on it. |
| `minWidth` | `number` | `MIN_WIDTH` | In pixels (280). |
| `maxWidth` | `number` |  | In pixels; 88% of the window at most in any case. |
| `fullWidthBelow` | `number` |  | The window's width under which a side sheet takes the whole of it (none): 640, say, for a record that needs a phone's whole screen. It is then neither resized nor left a strip of the page beside it. |
| `onResize` | `(width: number) => void` |  | The width the reader gave, in pixels. |
| `padding` | `none` · `sm` · `md` · `lg` | `"md"` | The padding of its header, body and footer (`md`, EasyUI's). |
| `showCloseButton` | `boolean` | `true` | Its close button (true), as every layer names it (`showCloseButton`). |
| `closePosition` | `inside` · `outside` | `"inside"` | The close button inside the panel, or outside it, on the side facing the page. |
| `aria-label` | `string` |  | Its name, for a sheet without a SheetTitle. |
| `className` | `string` |  |  |
| `children` | `ReactNode` | required |  |

### SheetHeader

It takes what a `<div>` takes.

### SheetTitle

It takes what a `<h2>` takes.

### SheetDescription

It takes what a `<p>` takes.

### SheetBody

It takes what a `<div>` takes.

### SheetFooter

It takes what a `<div>` takes.

### SheetClose

It takes what a `<button>` takes.

## Examples

Each is a file, written as an application would write it.

- **A record beside the page** (`../examples/overlays/sheet/record.tsx`): From the right, widened by its edge or the arrow keys on it; a child sheet beside its parent, or over it on a narrow screen.
- **From each side** (`../examples/overlays/sheet/sides.tsx`): From the left for filters, the close button outside; from the top or the bottom, swiped away on a touch screen.
- **Its widths** (`../examples/overlays/sheet/sizes.tsx`): sm, md (the default) and lg, or any number of pixels.
- **The whole of a phone** (`../examples/overlays/sheet/phone.tsx`): fullWidthBelow={640}: under that width it takes the whole window, with no edge to resize it by; without it, a sheet leaves a strip of the page beside it.
- **Beside the page** (`../examples/overlays/sheet/push.tsx`): type="push": from a window 1024 px wide, the page makes room for it and stays in use; narrower, it covers the page.
- **Without a backdrop** (`../examples/overlays/sheet/non-modal.tsx`): modal={false}: the page stays in use under it. onOpenChange says why it closed.
