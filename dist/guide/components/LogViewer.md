# LogViewer

A job's output as it is written (a build, a deploy, an import): numbered lines, errors and warnings in their tones, the newest line in sight until the reader scrolls up, a search going from one line found to the next, wrapping, copying, downloading.

**You provide** `label` (its header and its name for a screen reader), `lines` (oldest first, appended as they arrive) or `text`; `height` (384px by default); `downloadName`; `follow` (on by default), `defaultWrap`, `maxLines` (50,000 kept) and `droppedLines` for lines a server already left out; `emptyText`.

```tsx
<LogViewer label="Deploy to sandbox" lines={lines} height={280} downloadName="deploy-1024-sandbox.log" />
```

- A line's level is read from its words (ERROR, WARN, INFO, a traceback): an error in `negative`, a warning in `warning`, each marked at its edge, info's edge in `info`. Set in `mono` on `surface`, `radius-xl`.
- Scrolled up, "Jump to the end" follows the newest line again.
- Only the lines in sight are drawn: a log of a hundred thousand lines scrolls as one of a hundred. Code to read is a `CodeBlock`.

## Accessibility

A region named by its `label`. Its lines are a log a screen reader reads when asked, not as it grows, and, while they scroll, a stop of the keyboard whose keys scroll them: none while they fit. The search says where it is ("3 of 12", "No match"); Wrap long lines says whether it is on.

| Key | What it does |
|---|---|
| Enter, Shift+Enter | In the search: the next line found, the one before |
| ↓, ↑, Page Down, Page Up, Home, End | On the lines: scroll them |
| Tab | From the search through its buttons, then onto the lines while they scroll |

## Import

```tsx
import { LogViewer } from 'ioiti-ui'
```

## Props

### LogViewer

| Prop | Type | Default | What it does |
|---|---|---|---|
| `lines` | `readonly string[]` |  | The lines, oldest first; a job's output grows by lines appended. |
| `text` | `string` |  | Or the whole text, cut at its line breaks. |
| `label` | `string` | required | What the log is: its header, and its name for a screen reader ("Build log"). |
| `follow` | `boolean` | `true` | Keeps the newest line in sight as lines arrive; scrolling up stops it, and "Jump to the end" starts it again. |
| `maxLines` | `number` | `50_000` | The most lines kept: the earlier ones are dropped, and said to be above the first. |
| `droppedLines` | `number` | `0` | Lines already dropped before these (a server that sent only the end): counted in the numbers. |
| `defaultWrap` | `boolean` | `false` | Long lines wrapped at first; the reader can change it. |
| `height` | `number \| string` | `384` | The view's height; the log scrolls inside it. |
| `downloadName` | `string` | `'log.txt'` | The name of the file "Download" saves. |
| `emptyText` | `ReactNode` |  | Shown while nothing is logged: "Nothing logged yet." in the provider's language by default. |
| `className` | `string` |  |  |

## Examples

Each is a file, written as an application would write it.

- **A job as it runs** (`../examples/code/log-viewer/running.tsx`): Its output as it is written: the newest line in sight until the reader scrolls up, and “Jump to the end” to follow again. Search, wrap, copy and download in its header.
- **Errors and warnings** (`../examples/code/log-viewer/levels.tsx`): A line’s level is read from its words: an error and its traceback in the loss’s tone, a warning in the warning’s, each marked at its edge.
- **A long log** (`../examples/code/log-viewer/long.tsx`): Only the lines in sight are drawn: twenty thousand scroll as a hundred. The lines a server already left out are counted in the numbers.
- **Before its first line** (`../examples/code/log-viewer/empty.tsx`): Until something is logged, it says what will show there.
