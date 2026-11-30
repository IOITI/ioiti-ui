# Columns

Parts of a page side by side from a wide screen, one under the other below it: two panels, three, or what the page is about and a side beside it.

**You provide** the parts as `children`, each a column; `layout` (`halves` · `thirds` · `main-side` · `side-main`); `from` (`md` 768px · `lg` 1024px · `xl` 1280px, `lg` by default); `density="compact"` inside a panel; `className`.

```tsx
<Columns>
  <Panel title="Queues">…</Panel>
  <Panel title="Workers">…</Panel>
</Columns>
<Columns layout="main-side" from="xl">
  <Panel title="Release 2.4">…</Panel>
  <Panel title="At a glance" density="compact">…</Panel>
</Columns>
```

- At the page's gap (24px), which its parts keep one under the other; 16px with `density="compact"`, inside a panel.
- `main-side` gives the side 18rem, after the main column; `side-main`, before it. Each column may shrink below what it holds (a table scrolls in its own frame).
- The page is a column already (the shell's): a page needs no `div` of its own to stack its parts, only `Columns` to put some side by side. Tiles are a `KpiGrid`.
