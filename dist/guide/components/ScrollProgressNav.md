# ScrollProgressNav

The bar of a page's parts: it stays in view as the page scrolls, a line along its top says how far, it marks the part being read, and each part is a link to its place.

**You provide** `sections` (`[{ id, label, href?, index?, level? }]`, each `id` the id of its part's element), `label` (`Table of contents` by default, in IoitiProvider's language); `mode` (`fixed` by default · `sticky` · `inline` · `side`), `containerRef` (the element the page scrolls in: `useMainScroll()` inside the `AppShell`), `position` (`top-center` · `bottom-center` · `top-right`, with `fixed`), `scrollThreshold`, `activeId`, `onSectionClick`.

```tsx
const main = useMainScroll()
<ScrollProgressNav label="On this page" mode="sticky" containerRef={main ?? undefined}
  sections={[{ id: 'tabs', label: 'Tabs', href: '#tabs' }, { id: 'stepper', label: 'Stepper', href: '#stepper' }]} />
```

- **More parts than a row holds, or long names** (a page of documentation): `mode="side"`, a list in the side of a `Columns`, which stays in sight; a part of a part (`level`, its heading's) is set in. It has no pill for a phone: give the bar (`sticky`) under the width where the side stands, and hide each where the other is (`xl:hidden`, `max-xl:hidden`).

- It follows the scroll of `containerRef` (the window's with `fixed`): the part marked is the last whose top is within 120 px of the container's top, the first one above them all; at the end of the page, the last one begun on the screen. A part clicked stays marked until the reader scrolls on their own (wheel, touch, keys, the scroll bar), though the page can't bring it to its top. With `sticky`, `inline` or `side` and no `containerRef`, it follows nothing.
- A part with `href` is a link: a plain click scrolls to it, gives it the focus and writes it in the address in place; with ⌘ or Ctrl it opens in another tab. Give each part a `scroll-margin-top` so it lands clear of the bar.
- On a phone, its parts are a menu under a pill. The line and the current part are ink (the accent's `brand`, `brand-soft` and `brand-text` with one); `glass-float` under glass.

## Accessibility

A navigation landmark named by its `label`: its parts are the browser's own links (buttons, without `href`), the one being read said current; on a phone, a button opens their list and says whether it is open; Back to the top is a button too. A part followed is scrolled to and takes the focus, as the browser's own jump to `#part` gives it: the next Tab goes on from the part, and a screen reader reads on from it. A part that takes no focus of its own (a section) takes it for as long as it keeps it, with no ring.

## Import

```tsx
import { ScrollProgressNav } from 'ioiti-ui'
```

## Props

### ScrollProgressNav

| Prop | Type | Default | What it does |
|---|---|---|---|
| `sections` | `NavSectionItem[]` | `defaultSections` | Section navigation items |
| `scrollThreshold` | `number` | `150` | Threshold in px to morph into floating pill |
| `activeId` | `string` |  | Active section manual override or default |
| `mode` | `fixed` · `inline` · `sticky` · `side` | `'fixed'` | Position mode: 'fixed' attaches to screen viewport, 'inline'/'sticky' stays within parent container; 'side', a list in a column beside what it follows, for parts too many or too long for one row |
| `containerRef` | `RefObject<HTMLElement \| null>` |  | Optional scroll container reference |
| `onSectionClick` | `(id: string) => void` |  | Callback fired when a section is clicked |
| `position` | `top-center` · `bottom-center` · `top-right` | `'top-center'` | Position alignment when mode is 'fixed': 'top-center' \| 'bottom-center' \| 'top-right' |
| `className` | `string` |  | Custom class name |
| `label` | `string` |  | What the nav is called; the provider's language's by default ("Table of contents"). |

## Examples

Each is a file, written as an application would write it.

- **Sticky, in what scrolls** (`../examples/navigation/scroll-progress-nav/sticky.tsx`): mode="sticky" at the top of what scrolls, which containerRef names: the line along its top says how far, the part being read is marked, each part is a link to its place. This page’s own bar is one, on the page’s scroll.
- **Inline, above what it follows** (`../examples/navigation/scroll-progress-nav/inline.tsx`): mode="inline" outside the frame it follows: it stays where it is put and marks the part read in the frame below. Parts without an address are buttons.
- **At the side, for a long document** (`../examples/navigation/scroll-progress-nav/side.tsx`): mode="side" in the side of a Columns: more parts than a row holds, or longer names. It stays in sight, a line marks the part being read, and a part of a part (level) is set in.
