import { NotFoundPage } from 'ioiti-ui'
import { RouterRoot } from 'ioiti-ui/react-router'
import { createBrowserRouter } from 'react-router'
import type { RouteObject } from 'react-router'

import { FRAME_PATH } from './catalogue/catalogue'
import { CategoryPage } from './catalogue/CategoryPage'
import { FamilyPage } from './catalogue/FamilyPage'
import { FramedExample } from './catalogue/FramedExample'
import { FORMER_ADDRESSES, GONE } from './catalogue/legacy'
import { LegacyRedirect } from './catalogue/LegacyRedirect'
import type { Examples } from './catalogue/types'
import { GalleryShell } from './chrome'
import { PatternQueries } from './pages/PatternQueries'
import { RecordPattern } from './pages/RecordPattern'
import { PAGES, type GalleryPage } from './routes'

/** Each category's examples: a chunk of their own, loaded with the first of its pages. */
const EXAMPLES = import.meta.glob<{ default: Examples }>('./components/*/examples.ts')

function loadExamples(slug: string): Promise<Examples> {
  const load = EXAMPLES[`./components/${slug}/examples.ts`]
  return load ? load().then((module) => module.default) : Promise.resolve({})
}

function route(page: GalleryPage): RouteObject {
  const where = page.path === '/' ? { index: true as const } : { path: page.path }
  const { category, family } = page
  if (category) {
    return {
      ...where,
      lazy: async () => {
        const examples = await loadExamples(category.slug)
        return {
          element: family ? (
            <FamilyPage category={category} family={family} examples={examples} />
          ) : (
            <CategoryPage category={category} examples={examples} />
          ),
        }
      },
    }
  }
  return { ...where, element: page.element }
}

/** The former pages whose address is no page now: to where their parts went; a component renamed, to its page. */
const LEGACY_ROUTES: RouteObject[] = [...Object.keys(GONE), ...FORMER_ADDRESSES.map(({ from }) => from)].map((path) => ({
  path,
  element: <LegacyRedirect />,
}))

/** A record of the list pattern, at its own address, under the list in the trail: the record pattern's page. */
const RECORD_ROUTES: RouteObject[] = [{ path: '/patterns/list/:id', element: <PatternQueries><RecordPattern /></PatternQueries> }]

/** An example alone, in a window of its own (PhoneWindow): outside the shell, and in no menu. */
const FRAME_ROUTE: RouteObject = {
  path: FRAME_PATH,
  loader: ({ params }) => loadExamples(params.category ?? ''),
  element: <FramedExample />,
}

/** The gallery is an application made with ioiti-ui: its own frame is the shell it shows. */
export const routes: RouteObject[] = [
  {
    element: <RouterRoot />,
    children: [
      ...PAGES.filter((page) => page.bare).map(route),
      FRAME_ROUTE,
      {
        element: <GalleryShell />,
        children: [...PAGES.filter((page) => !page.bare).map(route), ...RECORD_ROUTES, ...LEGACY_ROUTES, { path: '*', element: <NotFoundPage /> }],
      },
    ],
  },
]

/** Under the site's path when published (`vite build --base`: `/ioiti-ui/` on GitHub Pages), `/` in development. */
export const router = createBrowserRouter(routes, { basename: import.meta.env.BASE_URL })
