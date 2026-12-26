# TopologyMap

What runs, and how each part reaches the others: a card for each server or site, a line for each link, both with their state in a word.

**You provide** `nodes` (`[{ id, name, status, statusLabel?, icon?, details?, row? }]`, `status` as `StatusBadge`'s, `row` from the top), `links` (`[{ from, to, status, statusLabel?, label?, directed? }]`), `label` (what it is the map of); `value` and `onChange` where a card chooses what the page shows.

```tsx
<TopologyMap label="The servers of the shop"
  nodes={[
    { id: 'paris', name: 'Paris', status: 'ok', statusLabel: 'Leads', details: ['Since 08:42'] },
    { id: 'lyon', name: 'Lyon', status: 'ok', statusLabel: 'Ready' },
  ]}
  links={[{ from: 'paris', to: 'lyon', status: 'ok', label: '0.2 s behind', directed: true }]} />
```

- Two or three cards a row, their details two or three short lines; what they all go through in a row of its own, under them. Many small things that call each other are a `DependencyTrace`.
- A line is `positive`, `warning` or `negative`, broken where it carries nothing, with an icon and its `label` in its middle.
- It lives: a card that changes place glides there with its links, one that comes fades in as its link is drawn to it, one that goes fades with its own. A state that changes marks its card for a moment. Its `id` tells a card.
- Narrower than 560 px, the cards stand one under the other and the links are a list under them.

## Accessibility

A region named by its `label`, holding the cards and the list of the links, which a screen reader reads at any width ("Paris to Lyon · 0.2 s behind, Up"). With `onChange`, each card is a button, said pressed when it is the one chosen; the lines and their words are drawn only.

| Key | What it does |
|---|---|
| Tab, Shift+Tab | The next card, or the one before |
| Enter, Space | Chooses it |
