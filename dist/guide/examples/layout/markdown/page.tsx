import { Markdown, markdownHeadings, ScrollProgressNav } from 'ioiti-ui'
import { useRef } from 'react'

import { RETURNS } from '../../../samples/documents'

const PARTS = markdownHeadings(RETURNS).map((heading) => ({ ...heading, href: `#${heading.id}` }))

export default function MarkdownPage() {
  const frame = useRef<HTMLDivElement>(null)
  return (
    <div ref={frame} className="grid h-112 gap-8 overflow-y-auto rounded-xl border border-border/70 px-4 py-6 lg:grid-cols-[minmax(0,1fr)_12rem]">
      <Markdown
        anchors
        content={RETURNS}
        // A file beside it, made a page of the application: here, a part of this page.
        resolveLink={(address) => (address === 'carrier.md' ? '#picture' : address)}
      />
      <ScrollProgressNav mode="side" label="On this page" containerRef={frame} className="max-lg:hidden" sections={PARTS} />
    </div>
  )
}
