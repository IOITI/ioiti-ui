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

## Import

```tsx
import { PageHeader } from 'ioiti-ui'
```

## Props

### PageHeader

| Prop | Type | Default | What it does |
|---|---|---|---|
| `title` | `string` |  | Its heading. None while its record loads: the name of the row that led to it stands there meanwhile (a link whose words are the name of its page: `TextLink variant="hover"`, or `data-page-name`), a skeleton where nothing said it. |
| `name` | `string` |  | What the trail of the top bar and the browser's tab call the page, where it is deeper than its heading says: a tab of a record, or a record of a tab, under the record's own header ("Exceptions", then "List 42", under "Acme (1024)"). Its title by default. |
| `description` | `ReactNode` |  |  |
| `actions` | `ReactNode` |  |  |
| `parents` | `Crumb[]` |  | For the trail of the top bar, on a page deeper than the menu: the pages between its entry of the menu and itself (the order a line of it belongs to). Its name is the page's own step. |

## Examples

Each is a file, written as an application would write it.

- **Title, description, actions** (`../examples/layout/page-header/actions.tsx`): The page’s first block: its title, what it holds in a sentence, its actions on the right (a link drawn as a button to create, a button to act). One a page: it names the tab.
- **A page deeper than the menu** (`../examples/layout/page-header/deeper.tsx`): parents gives the trail the pages between the menu and this one. Under a record’s header, name says which of its tabs is shown, the heading keeping the record.
- **A long title, a narrow column** (`../examples/layout/page-header/long-title.tsx`): Its title and description wrap; its actions go under them once the room is short, as on a phone.
