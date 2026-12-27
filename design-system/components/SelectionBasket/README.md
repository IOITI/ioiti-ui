# SelectionBasket

What a table's selection can do: the count, select all, clear, and the actions, a disabled one saying why; it shows while something is selected.

**You provide** `selectedCount`, `totalCount`, `noun` (`['run', 'runs']`; "item(s) selected" in IoitiProvider's language by default, as are the default actions), `actions` (`[{ id, label, icon?, variant?, onClick?, href?, disabled?, title? }]`, `variant` one of `default` · `primary` · `danger`), `onClearSelection`, `onSelectAll`; `allSelected` (when a search hides some), `mode` (`fixed` by default, at the bottom of the window · `sticky` · `contained` · `inline`), `linkComponent`.

```tsx
<SelectionBasket mode="inline" selectedCount={selected.length} totalCount={runs.length} noun={['run', 'runs']}
  onClearSelection={clear} onSelectAll={selectAll}
  actions={[
    { id: 'compare', label: 'Compare', icon: <GitCompare className="size-3.5" />, href: compareUrl, disabled: selected.length < 2, title: 'Two to four runs can be compared' },
    { id: 'remove', label: 'Remove', icon: <Trash2 className="size-3.5" />, variant: 'danger', onClick: remove },
  ]} />
```

- An action that leads to another page has `href`: it is a link, the application's (`LinkProvider`) or `linkComponent`. A disabled action's `title` says why in a tooltip, on hover, focus or tap.
- The count and a `primary` action are ink (the accent's `brand` with one), `danger` is red; the bar floats, `glass-float` under glass. Too wide, it scrolls sideways inside itself.
- At the foot of the window or of the page (`fixed`, `sticky`), the toasts stand above it: the Undo of what was just removed never hides what can be done with the next.
- `DataTable` shows one under itself (its `selectionBasket`); use this one alone for a list of your own.
- The digits of its count roll as things are chosen; its bar stays where it is.
