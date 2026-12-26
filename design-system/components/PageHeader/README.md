# PageHeader

The title of a page and what it does, with its actions on the right; it names the browser tab and ends the top bar's trail.

**You provide** `title` (nothing while its record loads), a one-sentence `description`, `actions` (a `ButtonLink` to create, a `Button` to act); `parents` (`[{ label, href }]`) for the pages between the menu and this one; `name` when a record's header stays the title while one of its tabs is shown.

```tsx
<PageHeader title="Orders" description="Every order, newest first."
  actions={<ButtonLink href="/orders/new" size="sm" leftIcon={<Plus />}>New order</ButtonLink>} />
```

- One a page, set in `page-title` (h1). It is the page's first block.
- A record's title is its name, as the list that leads to it says it: the row's name grows into it. While the record loads, leave it out (`title={order.data?.name}`): the row's name stands there, or a skeleton, never a word that is replaced.
- The title is a noun; the description says what is there and in what order.
- A title that was awaited fades in over its skeleton, on the same line.
