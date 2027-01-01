# CodeBlock

Code to read and copy (a payload, a configuration, a command, a diff), coloured in the `code-*` tokens; `Code` for a reference inside a sentence.

**You provide** `code`, `language` (`json` · `ts` · `js` · `css` · `shell` · `toml` · `yaml` · `python` · `diff`…); `label` (a file name, what it is); `lineNumbers`, `highlightLines`, `wrap`; `copyable` (on by default).

```tsx
<CodeBlock label="Order IT-1042, as the server sent it" language="json" lineNumbers code={json} />
```

- Set in `code-block`, on `surface-raised`. Code to edit is `CodeEditor` (`ioiti-ui/code`, not in this bundle); a process's output is a `LogViewer`.
- A line longer than the block scrolls sideways in it, fading out on the side where there is more; `wrap` folds it instead.

## Import

```tsx
import { CodeBlock, Code } from 'ioiti-ui'
```

## Props

### CodeBlock

| Prop | Type | Default | What it does |
|---|---|---|---|
| `code` | `string` | required |  |
| `language` | `json` · `js` · `jsx` · `ts` · `tsx` · `css` · `shell` · `toml` · `yaml` · `diff` · `python` · `text` | `'text'` | How it is coloured: `text` not at all. |
| `highlight` | `(code: string) => CodeToken[]` |  | Another language's tokens, from the code: its own tokeniser. |
| `label` | `ReactNode` |  | Above the code: a file's name, what the code is. |
| `lineNumbers` | `boolean \| number` | `false` | The lines numbered, from 1 or from the number given. |
| `highlightLines` | `number[]` | `[]` | Lines to look at, by their number (from 1, or from `lineNumbers`). |
| `maxHeight` | `number \| string` |  | Taller code scrolls inside it. |
| `wrap` | `boolean` | `false` | Long lines wrapped, rather than scrolled sideways. |
| `copyable` | `boolean` | `true` | A button that copies the code. |
| `className` | `string` |  |  |

### Code

| Prop | Type | Default | What it does |
|---|---|---|---|
| `children` | `ReactNode` | required | The code: a name, a value, a key. |
| `className` | `string` |  |  |

## Examples

Each is a file, written as an application would write it.

- **Numbered, a line marked** (`../examples/code/code-block/payload.tsx`): A payload to read and copy, in the design’s code colours, each 4.5:1 on its surface in every look: its lines numbered, the one that matters marked.
- **A configuration** (`../examples/code/code-block/configuration.tsx`): TOML and YAML, each under the name of its file.
- **What changed** (`../examples/code/code-block/diff.tsx`): A unified diff: what was removed in the loss’s tone, what was added in the gain’s, each line also marked at its edge.
- **A long file, or a part** (`../examples/code/code-block/long-file.tsx`): Taller than maxHeight, it scrolls inside; a part of a file is numbered from where it starts, and its marked lines by those numbers.
- **Commands, wrapped** (`../examples/code/code-block/commands.tsx`): A shell’s commands and a few lines of TypeScript. A long line scrolls sideways, or breaks where the line ends (wrap).
- **In a sentence** (`../examples/code/code-block/inline.tsx`): Code is a word of code inside a sentence: a function, a value, a file’s name.
