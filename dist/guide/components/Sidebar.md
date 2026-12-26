# Sidebar

The application's menu, beside the page from 768px up and a drawer below: its sections, entries with an icon and a badge, entries that open on their children, the page shown marked. `AppShell` draws it from its menu; alone, it takes its sections.

**You provide** `sections` (`[{ id, title?, foldable?, place?, items: [{ id, label, icon, href?, badge?, badgeTone?, children? }] }]`; `sidebarSections(menu)` makes them from a `Menu`), `activeId`; `onActiveChange` (an entry without an `href` is a button), `linkComponent`, `header` and `footer`; `collapsed` or `defaultCollapsed`, with `onCollapsedChange`, or `collapsedStorageKey` to keep the reader's choice in the browser; `mobileOpen` with `onMobileOpenChange`, opened by `SidebarTrigger` (a button of the top bar, shown below 768px only).

```tsx
<Sidebar sections={sidebarSections(MENU)} activeId={current.id}
  header={<AppBrand name="My App" detail="v1.2.0" />}
  footer={<SidebarFooterButton icon={<LogOut />} label="Sign out" onClick={signOut} />}
  mobileOpen={open} onMobileOpenChange={setOpen} />
<SidebarTrigger onClick={() => setOpen(true)} />
```

- ⌘B (Ctrl B) folds it to a rail of icons, each named in a tip, as its Collapse button does. In the rail a badge is a dot on its icon, in its tone, its words in the entry's name and tip. In `header` and `footer`, `useSidebar()` says whether it is folded.
- The page shown is marked in the accent where there is one. A badge counts, quiet, or says a state in `warning` or `danger` with a dot.
- A folded section (`foldable`) stays folded for each reader, in their browser, until the page shown is in it. Folded, it shows a dot when an entry under it has a badge, in the gravest tone among them.
- An entry with children and an `href` is a page and a link, its chevron apart opening it; the one that is, or holds, the page shown opens at every page. Closed, it shows a dot when a child has a badge, in the gravest tone among them.
- Folded to the rail, an entry with children shows its pages in a menu beside it (its own page first, unless a child is at its address), the page shown marked; it keeps the pill while it holds the page shown.
- A section placed at the foot (`place: 'footer'`) is drawn above Collapse, without a heading: a page the reader goes to now and then, the documentation.
- Beside the page it is `glass-bar` under glass; the drawer is `glass-float`, closed by a choice, Escape, its close button, its scrim or a swipe.
- Folded, its words fade together as its width glides, and its entries go to their places in the rail; the mark of the page shown goes from an entry to a page under it.

## Accessibility

A navigation landmark ("Main"): each entry a link (a button, without `href`), the page shown said current. An entry that opens on its children, its chevron beside a link, and a folded section's heading are buttons that say whether they are open; folded to the rail, an entry is named by its label and its badge, and one with children opens its pages in a `DropdownMenu`. The drawer is a dialog ("Navigation"): opened, the focus goes to the page shown in it, Tab stays in it, and closed it goes back to the button that opened it, which says whether it is open (`aria-expanded`, `aria-controls` its `drawerId`: `AppShell` gives both). Collapse says its keys (`aria-keyshortcuts`).

| Key | What it does |
|---|---|
| ⌘B (Ctrl+B) | Folds it to the rail, and back; below 768px, opens the drawer and closes it |
| Tab, Shift+Tab | Through its entries, their chevrons and its sections' headings |
| Enter | On an entry that is a link: follows it (in the drawer, closing it) |
| Enter, Space | On a button: opens an entry or a section, or closes it; in the rail, opens an entry's pages |
| Escape | Closes the drawer |

## Import

```tsx
import { Sidebar, SidebarTrigger } from 'ioiti-ui'
```

## Props

### Sidebar

| Prop | Type | Default | What it does |
|---|---|---|---|
| `sections` | `SidebarSection[]` | required |  |
| `activeId` | `string` | required |  |
| `onActiveChange` | `(id: string) => void` |  | Optional; an entry with an `href` leads there by itself. |
| `linkComponent` | `ElementType` |  | What draws an entry that has an `href` (the router's link, given `href`); the application's link (LinkProvider) by default, else `a`. |
| `header` | `ReactNode` |  |  |
| `footer` | `ReactNode` |  |  |
| `collapsed` | `boolean` |  |  |
| `defaultCollapsed` | `boolean` | `false` |  |
| `onCollapsedChange` | `(collapsed: boolean) => void` |  |  |
| `collapsedStorageKey` | `string` |  | Where the browser keeps the reader's choice of the rail (`localStorage`), so that the sidebar opens as it was left; `defaultCollapsed` until a choice is kept. Not kept without it, nor while `collapsed` is given. |
| `mobileOpen` | `boolean` |  |  |
| `onMobileOpenChange` | `(open: boolean) => void` |  |  |
| `drawerId` | `string` |  | The id of the drawer a phone shows, for the control that opens it to name (`aria-controls`, as AppShell's does). |
| `className` | `string` |  |  |

### SidebarTrigger

It takes what a `<button>` takes.

## Examples

Each is a file, written as an application would write it.

- **Sections, badges and children** (`../examples/shell/sidebar/sections.tsx`): The menu alone, as AppShell draws it: an entry with children opens on them, a section folds, a badge counts or says a state. Without an href an entry is a button, and onActiveChange says which. Beside the page from 768 px up only (hidden md:block).
- **Folded to its icons** (`../examples/shell/sidebar/folded.tsx`): collapsed and onCollapsedChange: its own Collapse button and a switch beside it agree. Folded, each entry is named in a tip, the header and the footer keep their first part.
- **Folded, an entry’s pages beside it** (`../examples/shell/sidebar/rail-pages.tsx`): In the rail, an entry with pages under it shows them in a menu beside it: its own page first unless one of them is at its address, the page shown marked, the arrows and Escape as in DropdownMenu. The entry holding the page shown keeps the pill. A section placed at the foot (place: 'footer') is drawn above Collapse.
- **A drawer on a phone** (`../examples/shell/sidebar/drawer.tsx`): Below 768 px it is a drawer over the page, opened by SidebarTrigger (shown only there), closed by a choice, Escape, the scrim or a swipe. From 768 px up it stands beside the page and the trigger is hidden.
