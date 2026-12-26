# AIResponse

An assistant's answer: Markdown read as it streams (never as HTML), its sources, and copy, regenerate and feedback under it.

**You provide** `content` (Markdown), `status` (`idle` · `generating` · `streaming` · `complete` · `error` · `cancelled`), `modelName`; `sources` (`[{ id, title, url?, snippet? }]`); `onRegenerate`, `onFeedback` with `feedback` given before; `thinking` (`{ label, lines?, since? }`) for what it does while nothing is written. Or compose it from `AIResponseHeader`, `AIResponseContent`, `AIResponseToolsSummary`, `AIResponseSources`, `AIResponseActions`.

```tsx
<AIResponse content={answer} status={done ? 'complete' : 'streaming'} modelName="Model 2"
  sources={sources} onRegenerate={ask} onFeedback={(type) => send(type)} />
```

- A same-site link is the application's (`LinkProvider`); any other opens a new tab; a dangerous one (`javascript:`) is no link at all.
- Unfinished code fences and lists render as they stream. Copy, regenerate and feedback wait for its first word.
- Drawn on `surface` with a hairline `border`; `glass-card` under glass. The request is a `PromptComposer`; the steps taken, `AIAgentActivity`.
- What it was doing gives way to its first words in a fade; its sources and actions unfold once they are there. The words themselves are written at once.

## Import

```tsx
import { AIResponse, AIResponseHeader, AIResponseContent, AIResponseToolsSummary, AIResponseSources, AIResponseActions, AIResponseThinking } from 'ioiti-ui'
```

## Props

### AIResponse

| Prop | Type | Default | What it does |
|---|---|---|---|
| `content` | `string` | `""` | Markdown text. Safe to stream into: unfinished code fences and lists render fine |
| `status` | `idle` · `generating` · `streaming` · `complete` · `error` · `cancelled` | `"complete"` |  |
| `modelName` | `string` |  | No default (EasyUI's "EasyAI 2.0"): without one, no badge. |
| `sources` | `AIResponseSource[]` | `[]` |  |
| `onRegenerate` | `() => void` |  |  |
| `onFeedback` | `(type: "like" \| "dislike") => void` |  |  |
| `feedback` | `like` · `dislike` | `null` | The feedback given before (kept by the application), shown pressed. |
| `thinking` | `AIResponseThinkingProps` |  | What it is doing while nothing of its answer is written (`AIResponseThinking`), in place of a skeleton. |
| `className` | `string` |  |  |
| `children` | `ReactNode` |  | Custom composition using the compound parts. Defaults to header + content + sources + actions |

### AIResponseHeader

| Prop | Type | Default | What it does |
|---|---|---|---|
| `title` | `string` |  | "Assistant" in the provider's language by default. |
| `modelBadge` | `string` |  |  |
| `timestamp` | `string` |  |  |
| `icon` | `ReactNode` |  |  |
| `className` | `string` |  |  |

### AIResponseContent

| Prop | Type | Default | What it does |
|---|---|---|---|
| `className` | `string` |  |  |

### AIResponseToolsSummary

| Prop | Type | Default | What it does |
|---|---|---|---|
| `toolCount` | `number` | required |  |
| `tools` | `Array<{ name: string; status?: "success" \| "running" \| "error"; duration?: string }>` | `[]` |  |
| `onToggleDetails` | `() => void` |  |  |
| `className` | `string` |  |  |

### AIResponseSources

| Prop | Type | Default | What it does |
|---|---|---|---|
| `sources` | `AIResponseSource[]` |  |  |
| `title` | `string` |  | "Sources" in the provider's language by default. |
| `defaultExpanded` | `boolean` | `false` |  |
| `className` | `string` |  |  |

### AIResponseActions

| Prop | Type | Default | What it does |
|---|---|---|---|
| `className` | `string` |  |  |

### AIResponseThinking

| Prop | Type | Default | What it does |
|---|---|---|---|
| `label` | `string` | required | What it does now, under a shimmer ("Thinking", "Waiting for 3 runs"): the one part read out as it changes. |
| `lines` | `string[]` | `[]` | What it is about, shown one after the other under the label, round and round. |
| `since` | `string \| number \| Date` |  | When it began: the time it has taken is said beside the label. |
| `interval` | `number` | `4` | Seconds each line is shown. |
| `className` | `string` |  |  |

## Examples

Each is a file, written as an application would write it.

- **Streamed, then complete** (`../examples/ai/ai-response/streaming.tsx`): Markdown read as it streams (never as HTML), then its sources, copy, regenerate and feedback. A same-site link is the application’s; any other opens a new tab, and a dangerous one is no link at all.
- **Working, before its first word** (`../examples/ai/ai-response/working.tsx`): In place of a skeleton: what it does now and for how long, then what it is about, a line at a time (held under the pointer). Only what it does is read out as it changes.
- **Composed from its parts** (`../examples/ai/ai-response/parts.tsx`): Its header, its content, the tools it used, its sources and its actions, in the order an application needs; feedback given before shown pressed.
- **Stopped, failed, not asked** (`../examples/ai/ai-response/states.tsx`): Stopped, what was written stays and says so; failed, it says why and offers to try again; before a question, it waits.
