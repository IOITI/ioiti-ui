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
