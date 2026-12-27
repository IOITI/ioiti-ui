import { CodeBlock, Disclosure, Panel } from 'ioiti-ui'
import type { ReactNode } from 'react'

import { LANGUAGES, useGalleryLanguage } from '../language-context'
import { PhoneWindow } from './PhoneWindow'
import { RouterApart } from './RouterApart'
import type { Example, ExampleInfo } from './types'

interface ExamplePanelProps {
  info: ExampleInfo
  example: Example | undefined
  /** In place of its title: a category's page names the family, linked to its page. */
  title?: ReactNode
  description?: ReactNode
  /** What leads further, in its header (a category's "All 4 examples"). */
  action?: ReactNode
  /** Its source, under it, folded: a category's page leaves it to the family's. */
  code?: boolean
  /** Its anchor; the example's id by default. */
  id?: string
  /** The address it is drawn at alone, for one that asks for a window of its own (`phone`). */
  frame?: string
}

/** An example at work, and the file it is (folded under "Code"), which an application can start from. */
export function ExamplePanel({ info, example, title, description, action, code = true, id, frame = '' }: ExamplePanelProps) {
  // The example speaks the components' language, which a screen reader reads with its rules; the page around, English.
  const { language } = useGalleryLanguage()
  const lang = language === 'en' ? undefined : LANGUAGES[language].lang
  return (
    <Panel id={id ?? info.id} title={title ?? info.title} description={description ?? info.description} action={action} className="scroll-mt-14">
      <div data-example={info.id} lang={lang} className="min-w-0">
        {!example ? (
          <p className="text-sm text-negative">No file for this example.</p>
        ) : info.phone ? (
          <PhoneWindow path={frame} title={info.title} />
        ) : info.ownRouter ? (
          <RouterApart>
            <example.Component />
          </RouterApart>
        ) : (
          <example.Component />
        )}
      </div>
      {code && example && (
        <Disclosure className="mt-5" summary="Code">
          <CodeBlock className="mt-3" language="tsx" code={example.source.trimEnd()} maxHeight={520} />
        </Disclosure>
      )}
    </Panel>
  )
}
