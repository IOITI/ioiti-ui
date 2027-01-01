import { Markdown } from 'ioiti-ui'

import { PICTURE, REPORT } from '../../../samples/documents'

export default function MarkdownPicture() {
  return <Markdown content={REPORT} resolvePicture={() => PICTURE} />
}
