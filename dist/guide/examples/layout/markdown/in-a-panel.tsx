import { Markdown, Panel } from 'ioiti-ui'

import { NOTES } from '../../../samples/documents'

export default function MarkdownInAPanel() {
  return (
    <Panel title="Version 4.2" description="22 October 2026">
      {/* Its headings are a level under the panel's title, whatever level the document gives them. */}
      <Markdown density="compact" content={NOTES} />
    </Panel>
  )
}
