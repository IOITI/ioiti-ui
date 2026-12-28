# Fold

What a button that stands elsewhere opens and closes: the items under an order's line, the field a setting asks for.

**You provide** `open` and the content as `children`; `id`, which the button names in its `aria-controls`.

```tsx
<Button aria-expanded={open} aria-controls="items" onClick={() => setOpen(!open)}>Show the items</Button>
<Fold id="items" open={open}>
  <div className="pt-4">…</div>
</Fold>
```

- It unfolds in 300 ms and folds away in 150, what is below making room; where motion is reduced, it only fades. It takes the place of a bare `{open && …}`, which jumps.
- Closed, it holds nothing: what was typed in it is gone, unless your page keeps it.
- Its padding goes inside it, on a box of your own: on the `Fold`, or as a margin around it, it would stay once closed.
- Where the words that open it stand right over it, use `Disclosure`, which draws them. For a list of sections, one open at a time, `Accordion`.

## Views

One view in place of another in the same box: the steps of an order, a line read then edited.

**You provide** `value` (the name of the view shown) and that view as `children`; `order`, the names in their order, where they have one.

```tsx
<Views value={step} order={['basket', 'address', 'payment']}>
  {step === 'basket' ? <Basket /> : step === 'address' ? <Address /> : <Payment />}
</Views>
```

- The new view is there and in use at once; the one before it fades beside it for 150 ms, out of reach, and the box glides to its new height.
- With an `order`, a view comes from its side: the next from the right, the one before from the left. Without, it fades in its place.
- `Tabs` does as much for its own views. A page in place of another is the router's.
- The focus is yours: after a step, give it to the new view's heading or its first field.

## Accessibility

Neither has a role nor keys of its own. The button that opens it is yours: give it `aria-expanded`, and `aria-controls` with the fold's `id`, and a screen reader says whether it is open. Closed, nothing of it is read nor reached. Of `Views`, the view shown is read as any part of the page; the one that leaves is neither read nor reached.

## Import

```tsx
import { Fold, Views } from 'ioiti-ui'
```

## Props

### Fold

| Prop | Type | Default | What it does |
|---|---|---|---|
| `open` | `boolean` | required | Whether it is shown: held by the page, which draws what opens it. |
| `id` | `string` |  | What the button that opens it names (`aria-controls`). |
| `children` | `ReactNode` | required | What it holds, out of the page while it is folded. |

And what a `<div>` takes.

### Views

| Prop | Type | Default | What it does |
|---|---|---|---|
| `value` | `string` | required | The view shown, by its name. |
| `order` | `readonly string[]` | `NONE` | The names of the views in their order: the next one comes from its side. Without it, they fade in their place. |
| `children` | `ReactNode` | required | The view shown, drawn by the page. |

And what a `<div>` takes.

## Examples

Each is a file, written as an application would write it.

- **Opened by a button elsewhere** (`../examples/layout/fold/under-a-button.tsx`): What a button beside it opens: it unfolds, what is below making room, where a bare condition jumps. The button says whether it is open (aria-expanded).
- **Asked for by a setting** (`../examples/layout/fold/by-a-setting.tsx`): A field that only one answer asks for unfolds under it. Its space goes inside the fold, and is gone with it.
- **Views: the steps of an order** (`../examples/layout/fold/views-steps.tsx`): order gives the side each comes from: the next from the right, the one before from the left. The new one is in use at once.
- **Views: read, then edited** (`../examples/layout/fold/views-read-and-edit.tsx`): Two views without an order: one fades in the place of the other, the box gliding to its height.
