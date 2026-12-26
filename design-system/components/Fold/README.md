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
