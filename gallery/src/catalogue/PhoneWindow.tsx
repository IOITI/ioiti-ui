import { useTheme } from 'ioiti-ui'
import { useHref } from 'react-router'

import { useGalleryLanguage } from '../language-context'

/**
 * An example in a window of its own, as wide as a phone's: what is drawn for a phone is told by the width of the window,
 * which a box in this page does not change. *path* is where it stands alone (`framePath`); it is read again as the look or
 * the language chosen here changes.
 */
export function PhoneWindow({ path, title }: { path: string; title: string }) {
  const { theme, accent, material } = useTheme()
  const { language } = useGalleryLanguage()
  return (
    <iframe
      key={[theme, accent, material, language].join()}
      src={useHref(path)}
      title={`${title}, in a window of its own`}
      loading="lazy"
      className="mx-auto block h-[44rem] w-full max-w-[390px] rounded-3xl border border-border bg-background"
    />
  )
}
