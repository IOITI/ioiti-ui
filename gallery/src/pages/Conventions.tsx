import { InlineMarkdown, Markdown, PageHeader, Panel } from 'ioiti-ui'

import conventions from '../../../docs/conventions.md?raw'
import { openingOf } from '../catalogue/documents'

// The conventions as docs/conventions.md writes them: its title and first paragraph the page's header, the rest below.
const { summary, rest } = openingOf(conventions)

export function Conventions() {
  return (
    <>
      <PageHeader title="Conventions" description={<InlineMarkdown content={summary} />} />
      <Panel>
        <Markdown content={rest} density="compact" />
      </Panel>
    </>
  )
}
