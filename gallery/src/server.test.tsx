// @vitest-environment node
// Every example drawn where there is no browser: a server, or a build that writes a page's HTML in advance
// (`renderToString`). Nothing it draws may ask for the window or the document before the page is in a browser: what floats
// is not open yet, the theme, the system and the width of the window are not known.
import { IoitiProvider } from 'ioiti-ui'
import { RouterRoot } from 'ioiti-ui/react-router'
import type { ComponentType } from 'react'
import { renderToString } from 'react-dom/server'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it } from 'vitest'

const modules = import.meta.glob<{ default: ComponentType }>('./components/*/*/*.tsx', { eager: true })

// Reads the window's address itself, as it is first drawn: an application drawn in the browser alone.
const IN_A_BROWSER = ['navigation/tabs/links']
// Brings a router of its own.
const OWN_ROUTER = 'shell/router-error-page/'

/** An example as an application would draw it: in its router, with its toasts. */
function drawn(name: string, Example: ComponentType) {
  if (name.startsWith(OWN_ROUTER)) return <Example />
  return <RouterProvider router={createMemoryRouter([{ element: <RouterRoot />, children: [{ path: '*', element: <Example /> }] }])} />
}

describe('an example drawn on a server', () => {
  it('has no document', () => {
    expect(typeof document).toBe('undefined')
    expect(typeof window).toBe('undefined')
  })

  for (const [path, { default: Example }] of Object.entries(modules)) {
    const name = path.replace(/^\.\/components\//, '').replace(/\.tsx$/, '')
    if (!Example || IN_A_BROWSER.includes(name)) continue
    it(`${name}: is drawn`, () => {
      expect(renderToString(<IoitiProvider appName="On a server">{drawn(name, Example)}</IoitiProvider>)).not.toBe('')
    })
  }
})
