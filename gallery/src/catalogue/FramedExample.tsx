import { NotFoundPage } from 'ioiti-ui'
import { useLoaderData, useParams } from 'react-router'

import { LANGUAGES, useGalleryLanguage } from '../language-context'
import { RouterApart } from './RouterApart'
import type { Examples } from './types'

/** The page of a PhoneWindow: the example its address names, alone, without the gallery around it. */
export function FramedExample() {
  const { family, example: id } = useParams()
  const example = useLoaderData<Examples>()[`${family}/${id}`]
  const { language } = useGalleryLanguage()
  if (!example) return <NotFoundPage />
  return (
    <div lang={LANGUAGES[language].lang}>
      <RouterApart>
        <example.Component />
      </RouterApart>
    </div>
  )
}
