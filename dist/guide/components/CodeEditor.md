# CodeEditor

Code to edit (a configuration, a rule, a document), from `ioiti-ui/code`: in the `code-*` colours, ⌘S saving, ⌘F searching, a server's parse errors marked where they are.

**You provide** `value`, `onChange`, `label` (what the code is, for a screen reader); `language` (`toml` · `yaml` · `json` · `markdown` · `python` · `text`); `diagnostics` (`[{ line, column?, message, severity? }]`, `severity` `error` · `warning`); `onSave`; `readOnly`, `wrap`, `lineNumbers` (on by default), `placeholder`, `minHeight`, `maxHeight`, `autoFocus`.

```tsx
import { CodeEditor } from 'ioiti-ui/code'

<CodeEditor label="Rule file" language="toml" value={toml} onChange={setToml} onSave={save} diagnostics={problems} maxHeight={320} />
```

- An entry of its own, on CodeMirror 6: an application that never edits code never bundles it. Load it lazily to keep it out of the first page; each language is a chunk of its own, loaded when first shown.
- Its frame is `surface` with a `border`, `radius-xl`; with the focus, its border darkens (the accent's `brand` with one), as a field's: no ring. Tab moves the focus on, as in any field.
- A problem is underlined where it is, marked in the gutter, its message on hover. Code to read only is a `CodeBlock`; two versions compared, a `DiffEditor`.

## Accessibility

Its text is a stop of the keyboard named by its `label`, said read-only with `readOnly`; what CodeMirror says (its search, a problem's message) is in the provider's language. Tab never stays in it.

| Key | What it does |
|---|---|
| Tab, Shift+Tab | The next control, or the one before: never an indent |
| ⌘] (Ctrl+]), ⌘[ (Ctrl+[) | Indents the line, or takes its indent back |
| ⌘S (Ctrl+S) | Saves (`onSave`) |
| ⌘F (Ctrl+F) | Opens its search, where Enter goes to the next match and Shift+Enter to the one before |
| Escape | Closes its search |
| ⌘Z (Ctrl+Z) | Undoes |
| ⌘⇧Z (Ctrl+Y) | Redoes |

## Import

```tsx
import { CodeEditor } from 'ioiti-ui/code'
```

## Props

### CodeEditor

| Prop | Type | Default | What it does |
|---|---|---|---|
| `value` | `string` | required | The code. Each change the user makes is given to `onChange`; a new value given replaces the document. |
| `onChange` | `(value: string) => void` |  |  |
| `language` | `toml` · `yaml` · `json` · `markdown` · `python` · `text` | `'text'` | How it is coloured (and indented): `text` not at all. Loaded when first used. |
| `readOnly` | `boolean` | `false` | Read, selected, searched and copied, not changed. |
| `wrap` | `boolean` | `false` | Long lines wrapped, rather than scrolled sideways. |
| `diagnostics` | `readonly CodeDiagnostic[]` |  | Problems found in the code (a server's parse errors), marked under the text and in the gutter. |
| `onSave` | `(value: string) => void` |  | Called with the code on ⌘S / Ctrl+S, the browser's own save kept from the page. |
| `label` | `string` | required | What the code is, for a screen reader: "Rule file". |
| `lineNumbers` | `boolean` | `true` | The lines numbered in a gutter. |
| `placeholder` | `string` |  | Shown while the document is empty. |
| `minHeight` | `number \| string` |  | At least this high (a number is pixels). |
| `maxHeight` | `number \| string` |  | At most this high: taller code scrolls inside it. |
| `autoFocus` | `boolean` | `false` | Takes the focus when it appears. |
| `className` | `string` |  |  |

## Examples

Each is a file, written as an application would write it.

- **Problems marked, saved with ⌘S** (`../examples/code/code-editor/diagnostics.tsx`): A server’s parse errors marked where they are, with their message on hover; ⌘S saves, ⌘F searches, Tab moves on. Its frame shows the focus as a field’s does.
- **Its languages** (`../examples/code/code-editor/languages.tsx`): TOML, YAML, JSON, Markdown, Python, or text: each coloured and indented, loaded when first used. The value is the page’s, said beside it.
- **Read only** (`../examples/code/code-editor/read-only.tsx`): Read, selected, searched and copied, not changed: an answer to look into, its long line wrapped.
- **Empty, with a placeholder** (`../examples/code/code-editor/empty.tsx`): A placeholder until the first word; no line numbers for prose, and a height that grows between its least and its most.
