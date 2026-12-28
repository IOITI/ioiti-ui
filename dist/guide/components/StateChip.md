# StateChip

A state the user must not miss, in the top bar of every page while it applies: a link to where it is dealt with.

**You provide** `href` (the page where it is dealt with), `tone` (`warning` to watch · `danger` to fix · `success` for good news), `icon` (a lucide icon, `className="size-3.5"`, `aria-hidden`), `label` (its words, which name it), `hint` (what it means and what to do).

```tsx
<AppShell … topBarChips={needsRestart && (
  <StateChip href="/settings" tone="warning" icon={<RotateCw className="size-3.5" aria-hidden />}
    label="Restart needed" hint="The services run an older configuration." />
)} />
```

- Shown only while the state applies, in `AppShell`'s `topBarChips`: nothing takes room while there is none. One that comes while the page is in front of the reader unfolds in the bar; one that was there from the start is simply there.
- Under 1024px the icon alone shows; its words are its name, its meaning its `Hint` (hover, keyboard focus, a tap).
- In the bar of a phone (`AppShell`'s `phoneBar`), its icon stays in sight while a page is read.
- The tones keep their colours (amber, red and emerald washes, darker words on light), never the accent's.
- It is a link (the application's, `LinkProvider`). A state of one page only is an `Alert` on that page.
- Several states that would take the top bar's room go together in one `StateSummary`.

## Import

```tsx
import { StateChip } from 'ioiti-ui'
```

## Props

### StateChip

| Prop | Type | Default | What it does |
|---|---|---|---|
| `href` | `string` | required | The page where it is dealt with. |
| `tone` | `warning` · `danger` · `success` | required | What it is: something to fix (danger), to watch (warning), or good news (success). |
| `icon` | `ReactNode` | required |  |
| `label` | `string` | required |  |
| `hint` | `ReactNode` | required | What it means and what to do, for the tooltip. |

## Examples

Each is a file, written as an application would write it.

- **Its tones** (`../examples/top-bar/state-chip/tones.tsx`): Something to watch (warning), to fix (danger), good news (success): a link to where it is dealt with, its meaning in its hint.
- **In the top bar** (`../examples/top-bar/state-chip/in-the-top-bar.tsx`): After the trail, while the state applies: nothing takes room once it is dealt with. Below 1024 px, the icon alone, its words still its name.
