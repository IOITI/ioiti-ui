# AppShell

The frame of every page: the sidebar with the application's menu, the top bar with the trail of where the page is, and the page in a column of `page-max-width`.

**You provide** `menu` (`{ sections, entries: [{ id, path, label, section, icon, badge?, badgeTone? }] }`), the `pathname` shown, the page as `children`; optionally `appName` (IoitiProvider's by default), `appDetail` (a version), `brandMark`, `sidebarFooter` (a `SidebarFooterButton` to sign out), `topBarChips` (a `StateChip` each, or a `StateSummary` of them all), `topBarEnd` (the theme button by default; a `UserMenu`), `phoneBar` (`true`, or what the bar of a phone holds: `end`, `menuEnd`, `onSearch`), `collapsedStorageKey` (where the browser keeps the reader's choice of the rail), `isWide(pathname)` for pages that need the whole width; `hash` (the part of the page the address shows, scrolled to and outlined for a moment; `RouterAppShell` gives it), `search` (the address's query, for entries that say values of it; `RouterAppShell` gives it), `className` (`h-full` in a box), `tabTitle` (whether its pages name the tab: not by default inside another shell). An entry under another takes `parent`. Its links are the application's (`LinkProvider`, or `RouterAppShell` with React Router).

```tsx
<AppShell menu={MENU} pathname={location.pathname} appDetail="v1.2.0"
  sidebarFooter={<SidebarFooterButton icon={<LogOut />} label="Sign out" onClick={signOut} />}
  topBarEnd={<><LookPicker /><ThemeToggle /></>}>
  <PageHeader title="Orders" description="Every order, newest first." />
  …
</AppShell>
```

- The sidebar is beside the page from 768px, a drawer below; ⌘B (Ctrl+B) folds it, and with `collapsedStorageKey` every page opens it as the reader left it. Under glass the sidebar and the top bar are `glass-bar`, unblurred over the still backdrop; what floats from them is drawn in `document.body`.
- On a phone, `phoneBar` draws one bar at the foot of the page, under the thumb, in place of the top bar and of the drawer: the page's name under its section, a link back to the step above it, the states (`topBarChips`), and in `end` the one or two things looked at all day. Pressed or drawn up, it is the whole menu, `menuEnd` at its head (all of `topBarEnd` by default), the sidebar's foot at its own, and "Go to a page…" where `onSearch` is given. `StateSummary`, `NotificationBell`, `StatusIsland` and `Popover` open in it, one at a time. A wider window is the same with or without it.
- Scrolled down, a page gets that bar's room back: it closes around the page's name, a state that stands out and a live figure, and is whole again a little way up, at either end of the page, on another page.
- With it, a phone's page takes the whole screen: the window scrolls it, so that the browser draws it under the clock and under its own bar. Fix nothing as wide as the window along its top or its foot: Safari would paint those places in its colour, in place of the page.
- A `SaveBar`, a `SelectionBasket`, a `FollowEnd` and the toasts stand above that bar by themselves. What an application holds to the foot of a page or of the window (`sticky`, `fixed`) adds `var(--phone-bar-room, 0px)` to its `bottom`.
- An entry ends with a count (`badge: 38`), quiet, or a state in a word in its tone (`badge: 'Degraded', badgeTone: 'warning'`, or `danger`), with a dot.
- The shell puts `page-gap` between the page's blocks: a page returns them side by side, no margins of its own.
- A change of page moves the page alone; the sidebar and the top bar stay still and in use. The page comes from where it stands beside the one left: from below or above, as in the menu; from the right for a page under it, from the left on the way back up; its blocks one after the other, within 480 ms. A link to a neighbour says so (`rel="next"`, `rel="prev"`), and its page comes from that side. Any other rises a few pixels; Back and Forward are at once.
- A row that opens its page is a link whose words are that page's title: its name grows into it. Back brings the list back where it was scrolled, that row marked and its link in focus. Both come with `RouterAppShell`; without React Router, give `visitKey` (which visit it is) and `returned` (reached by Back or Forward).
- A page deeper than the menu (`/orders/42`) stands under the entry its address starts with; its `PageHeader` names it in the trail.
- A page's tab kept in the query is an entry of its own when its `path` says the values (`/ops?tab=history`): the longest path wins, then the entry that says more of the query.
- An entry under another may be at its parent's address: it is the parent's first page ("Rules › Library"), and the trail says the parent without a link. A parent with a page of its own is a link in the trail.
- A section placed at the foot (`place: 'footer'`) is drawn above Collapse; the trail does not say its heading.
- A page that throws as it draws shows an `ErrorState` in its place, the sidebar and the top bar kept; another page clears it. `errorFallback` gives another, `false` none (the router's error page, or the application's boundary, catch it then).
- `pending` while the next page is on its way (`useNavigation().state === 'loading'`): a thin bar under the top bar after a moment, and the page said busy.

## Accessibility

Its first stop of the keyboard is a link, "Skip to the page", shown once it has the focus. The sidebar is the "Main" navigation, the trail the "Breadcrumb" one, the page the main landmark, said busy while the next one is on its way. A page that scrolls and holds no control is a stop of the keyboard itself, its arrows scrolling it.

With `phoneBar`, a phone's bar is the banner. Its button is named by what it opens and where the page is ("Navigation, Work, Orders"), with a state that waits in the menu ("with a warning"). Open, the bar is a dialog named by what it holds: the focus goes to the page shown in the menu, or to a panel's first control, and back to what opened it once closed.

| Key | What it does |
|---|---|
| Tab | From the top of a page: "Skip to the page" first, then the sidebar |
| Enter | On "Skip to the page": the focus on the page, past the menu |
| ⌘B (Ctrl+B) | Folds the sidebar to its rail, and back; below 768px, opens its drawer, or the menu of its bar |
| Enter, Space | On a phone's bar: its name opens the menu; another control opens in the bar |
| Tab, Shift+Tab | In a phone's bar once open: its controls, never the page behind |
| Escape | Closes what a phone's bar holds, the focus back on what opened it |
| ? | Lists the keyboard shortcuts (`ShortcutsDialog`), once one is registered with a description |
