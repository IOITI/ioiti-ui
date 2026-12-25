# Badge

A short state beside what it describes: soft, solid or outline, in a tone; a dot for what is live.

**You provide** one or two words as `children`; `tone` (a `StatusTone`: `neutral` · `info` · `success` · `warning` · `danger`), `variant` (`soft` · `solid` · `outline`), `dot`; `done` once what it says has ended well.

```tsx
<Badge tone="success">Paid</Badge>
```

- A tone means something; never colour a badge for decoration. The word carries the meaning, the colour repeats it.
- Set in `badge` (12px, medium), `radius-full`. A count in a dot or beside a menu's entry is `micro` (11px). For a health check's state, use `StatusBadge`.
- One badge for the state of one thing, given its next word and tone: it glides to its new width as its colours fade and its word rolls (in a table, its width is there at once). Not a badge per state, which would be cut from one to the next.
- `done` puts a check where the dot was, drawn as it comes true in front of the reader and simply there otherwise. For what is over (delivered, paid), never for what is merely going well.
