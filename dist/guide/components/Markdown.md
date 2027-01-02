# Markdown

A document written in Markdown: a page of documentation, a description, release notes, drawn in the design; `InlineMarkdown` for a line of it in a sentence.

**You provide** `content`; `density` (`regular`, a page to read, by default · `compact`, the size of the text around it); `anchors` (each heading a place a link leads to); `resolveLink` (where a link of the document leads, from its address as written); `resolvePicture` (what serves a picture: `src`, `dark` its twin for the dark theme, `width` and `height`). `InlineMarkdown` takes `content` and `resolveLink`.

```tsx
<Markdown anchors content={page.text}
  resolveLink={(address) => address.replace(/^(.+)\.md/, '/docs/$1')}
  resolvePicture={(file) => ({ src: `/pictures/${file}`, width: 1440, height: 900 })} />
```

- It draws what GitHub draws of the same file: headings (`#`), lists and steps with what is indented under them (a command, a table, another list), tables, code, quotes, callouts (`> [!WARNING]`), pictures alone on their line. HTML is drawn as the text it is written with, and a link that could run a script is its words alone.
- Its first headings are one level under the title of what holds it (a panel, a page), whatever level the document gives them.
- **What it holds, for the page around it**: `markdownHeadings(content)` for a `ScrollProgressNav` (`mode="side"` beside a long document); `markdownText(content)`, its words without their marks, for a search or a description.
- A picture is never wider than the text; a press opens it large, at its own size at least, scrolled where the window has not that room. With `width` and `height`, its room is kept before it comes.
- A link to another site opens in a tab of its own, an arrow after its words; the others go through the application's router.
- One document with `anchors` on a page: two would give the same places. An assistant's answer, which streams, is an `AIResponse`.

## Accessibility

Its headings are the page's own, in their order; a table is named by the heading above it, a callout by its kind (Warning), never by its colour alone. With `anchors`, a heading is a link to itself. A picture is named by its words, and so is the button over it (Enlarge, then those words): it opens a dialog that Escape closes, the focus back on the picture, and one wider than the window scrolls with the arrow keys.

## Import

```tsx
import { Markdown, InlineMarkdown } from 'ioiti-ui'
```

## Props

### Markdown

| Prop | Type | Default | What it does |
|---|---|---|---|
| `content` | `string` | required | The document, in Markdown. |
| `density` | `regular` · `compact` | `'regular'` | `regular`: a page to read. `compact`: the size of the text around it, for a note or a description in a panel. |
| `anchors` | `boolean` | `false` | Each heading a place a link leads to (`#its-words`, the id GitHub gives it), and a link to itself. For the document a page is about: one on a page. |
| `resolveLink` | `(href: string) => string` |  | Where a link of the document leads, from its address as it is written: a file beside it, made a page of the application. |
| `resolvePicture` | `(src: string) => MarkdownPicture` |  | A picture of the document, from its address as it is written. As it is written, without it. |
| `className` | `string` |  | Over the document's own classes: the space around it, its width. |

### InlineMarkdown

| Prop | Type | Default | What it does |
|---|---|---|---|
| `content` | `string` | required | The line, in Markdown. |
| `resolveLink` | `(href: string) => string` |  | Where a link of the line leads, from its address as it is written. |

## Examples

Each is a file, written as an application would write it.

- **A page of documentation** (`../examples/layout/markdown/page.tsx`): A file’s text in the design’s components: its steps with what they hold, a table, a callout, links to other pages through the router. With anchors, each heading is a place a link leads to; markdownHeadings lists them for the contents beside it.
- **Callouts** (`../examples/layout/markdown/callouts.tsx`): GitHub’s five (> [!WARNING]), each in its tone and named by its kind.
- **In a panel** (`../examples/layout/markdown/in-a-panel.tsx`): density="compact", the size of the text around it: a description, a release’s notes. Its headings are a level under the panel’s title.
- **A picture** (`../examples/layout/markdown/picture.tsx`): What serves it is the application’s to say (resolvePicture), one for each theme, its room kept. A press opens it large, at its own size at least: on a phone, what is written in it is read.
- **A line of it** (`../examples/layout/markdown/one-line.tsx`): InlineMarkdown, in a sentence, a description or a cell: its code, its strong words and its links, with no block around them.
