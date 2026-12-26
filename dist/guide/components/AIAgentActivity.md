# AIAgentActivity

What an assistant did, step by step: each step's state in words beside its time, its input and output on demand; its notes between stretches of steps, as its words; folded under its heading when asked. Composed from its parts, or whole.

**You provide** `activities` (`[{ id, kind?, type, title, status, statusLabel?, timestamp?, duration?, details? }]`): `kind: 'note'` for its words between steps; `type` (`thinking` · `searching` · `reading` · `writing` · `tool_execution` · `api_request` · `database_query` · `code_execution` · …); `status` (`pending` · `running` · `success` · `error` · `cancelled`); `details` (`{ input, output, codeSnippet, language }`). Then `isRunning`, `title`, `agentName`, `summary`, `inputLabel`, `outputLabel`, `notesLabel`; `collapsible` with `defaultOpen` (or `open`, `onOpenChange`).

```tsx
<AIAgentActivity activities={steps} isRunning summary="2 of 3 done" inputLabel="Asked" outputLabel="Answer">
  <AgentActivityHeader title="The October summary" agentName="Assistant" />
  <AgentActivityTimeline />
</AIAgentActivity>
```

- Always give `statusLabel` ("Done", "Running"): a state is said in words, never by the icon's colour alone (green done, red failed).
- The parts: `AgentActivityHeader` (with "Expand all" and "Collapse all" unless `showControls={false}`), `AgentActivityTimeline`, `AgentActivityItem` for one step alone, `AgentActivityNotes`.
- Drawn as a panel: `surface`, `border` at 70%, `radius-2xl`; `glass-card` under glass.
- A new step comes under the one before it: the others make room, the line grows to it, and its spinner ends in a drawn check. Know each by its `id`.

## Import

```tsx
import { AIAgentActivity, AgentActivityHeader, AgentActivityTimeline, AgentActivityItem, AgentActivityNotes } from 'ioiti-ui'
```

## Props

### AIAgentActivity

| Prop | Type | Default | What it does |
|---|---|---|---|
| `activities` | `AgentActivityItemData[]` | required |  |
| `isRunning` | `boolean` | `false` |  |
| `inputLabel` | `string` |  | The name of a step's input: "Asked" in the provider's language by default. |
| `outputLabel` | `string` |  | The name of a step's output: "Answer" in the provider's language by default. |
| `summary` | `string` |  | In the header, in place of "2 of 3 done" ("Not started" with no step), said in the provider's language. |
| `notesLabel` | `string` |  | The name of a group of notes, said to screen readers: "Notes" in the provider's language by default. |
| `collapsible` | `boolean` | `false` | Its steps fold under its header, which opens them again: `open` held by the caller (told by `onOpenChange`), or left to it from `defaultOpen` (open). |
| `open` | `boolean` |  |  |
| `defaultOpen` | `boolean` | `true` |  |
| `onOpenChange` | `(open: boolean) => void` |  |  |
| `title` | `string` |  | "Activity" in the provider's language by default. |
| `agentName` | `string` |  |  |
| `accentColor` | `string` |  |  |
| `defaultExpandedIds` | `string[]` | `[]` |  |
| `className` | `string` |  |  |
| `children` | `ReactNode` |  |  |

### AgentActivityHeader

| Prop | Type | Default | What it does |
|---|---|---|---|
| `title` | `string` |  | "Activity" in the provider's language by default. |
| `agentName` | `string` |  |  |
| `showControls` | `boolean` | `true` |  |
| `className` | `string` |  |  |

### AgentActivityTimeline

| Prop | Type | Default | What it does |
|---|---|---|---|
| `className` | `string` |  |  |

### AgentActivityItem

| Prop | Type | Default | What it does |
|---|---|---|---|
| `activity` | `AgentActivityItemData` | required |  |
| `isLast` | `boolean` | `false` |  |
| `className` | `string` |  |  |

### AgentActivityNotes

| Prop | Type | Default | What it does |
|---|---|---|---|
| `notes` | `AgentActivityItemData[]` | required |  |
| `className` | `string` |  |  |

## Examples

Each is a file, written as an application would write it.

- **Running, then done** (`../examples/ai/ai-agent-activity/running.tsx`): What an assistant did, step by step: each step’s state in words beside its time, its input and output on demand; its notes between stretches of steps, as its words, the last one still being written.
- **Folded under its heading** (`../examples/ai/ai-agent-activity/folded.tsx`): Whole from its props, folded when asked: its summary says what it holds. A step that failed says so in words, its output saying why.
- **From its parts** (`../examples/ai/ai-agent-activity/parts.tsx`): A timeline the page lays out itself, from notes and items; or one step alone.
- **Nothing done yet** (`../examples/ai/ai-agent-activity/empty.tsx`): Before its first step, it says so.
