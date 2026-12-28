import { act, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { MemoryRouter, Route, Routes, useNavigate } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { IoitiProvider } from '../components/IoitiProvider.js'
import { useMainScroll } from '../components/main-scroll-context.js'
import { PageHeader } from '../components/Panel.js'
import { RouterAppShell } from '../react-router/RouterAppShell.js'
import { RouterRoot } from '../react-router/RouterRoot.js'
import { MENU } from '../test/menu.js'
import { stubPhone } from '../test/phone.js'
import { AppShell } from './AppShell.js'

const root = document.documentElement
const main = () => screen.getAllByRole('main')[0]

/** What a page that follows the scroll hears of it, and where it was as it was first laid out. */
const heard = vi.fn()
const opened = vi.fn()

function Page({ title }: { title: string }) {
  const scroller = useMainScroll()
  useLayoutEffect(() => {
    opened(title, scroller?.current?.scrollTop)
  }, [scroller, title])
  useEffect(() => {
    const frame = scroller?.current
    const hear = () => heard(frame?.scrollTop)
    frame?.addEventListener('scroll', hear)
    return () => frame?.removeEventListener('scroll', hear)
  }, [scroller])
  return <PageHeader title={title} />
}

function Browser() {
  const navigate = useNavigate()
  return (
    <>
      <button onClick={() => void navigate('/customers')}>Customers</button>
      <button onClick={() => void navigate('/orders?late=1')}>The late ones</button>
      <button onClick={() => void navigate(-1)}>Back</button>
    </>
  )
}

function renderApp(phoneBar = true) {
  return render(
    <IoitiProvider appName="Shop">
      <MemoryRouter initialEntries={['/orders']}>
        <Routes>
          <Route element={<RouterRoot />}>
            <Route element={<RouterAppShell menu={MENU} phoneBar={phoneBar} />}>
              <Route path="orders" element={<Page title="Orders" />} />
              <Route path="customers" element={<Page title="Customers" />} />
            </Route>
          </Route>
        </Routes>
        <Browser />
      </MemoryRouter>
    </IoitiProvider>,
  )
}

/** The window scrolled, as a browser tells of it: to the document, not to the element. */
function scrollWindow(to: number) {
  root.scrollTop = to
  fireEvent.scroll(document)
}

let phone: ReturnType<typeof stubPhone>
beforeEach(() => {
  phone = stubPhone()
  // jsdom lays nothing out: a window as long as what is asked of it.
  Object.defineProperties(root, { scrollHeight: { value: 5000, configurable: true }, clientHeight: { value: 700, configurable: true } })
})
afterEach(() => {
  vi.unstubAllGlobals()
  Reflect.deleteProperty(root, 'scrollHeight')
  Reflect.deleteProperty(root, 'clientHeight')
  root.scrollTop = 0
  heard.mockClear()
  opened.mockClear()
})

describe('a phone’s page', () => {
  it('is what the window scrolls, for the browser to draw it under its own bar', () => {
    const { container, unmount } = renderApp()
    expect(main()).not.toHaveClass('overflow-y-auto')
    expect(container.firstElementChild).toHaveClass('min-h-dvh')
    expect(container.firstElementChild).not.toHaveClass('overflow-hidden')
    expect(root).toHaveAttribute('data-page-scroll')
    expect(window.history.scrollRestoration).toBe('manual')
    unmount()
    expect(root).not.toHaveAttribute('data-page-scroll')
    expect(window.history.scrollRestoration).not.toBe('manual')
  })

  it('scrolls in its own frame without the bar, and on a wide window', () => {
    const { unmount } = renderApp(false)
    expect(main()).toHaveClass('overflow-y-auto')
    unmount()
    phone.turn(false)
    renderApp()
    expect(main()).toHaveClass('overflow-y-auto')
    expect(root).not.toHaveAttribute('data-page-scroll')
  })

  it('is no stop of the keyboard, whose arrows scroll the window from anywhere', () => {
    Object.defineProperties(HTMLElement.prototype, { scrollHeight: { value: 5000, configurable: true }, clientHeight: { value: 700, configurable: true } })
    try {
      renderApp()
      expect(main()).not.toHaveAttribute('tabindex')
    } finally {
      Reflect.deleteProperty(HTMLElement.prototype, 'scrollHeight')
      Reflect.deleteProperty(HTMLElement.prototype, 'clientHeight')
    }
  })

  it('tells of its scroll what follows it (useMainScroll), as a frame of its own does', () => {
    renderApp()
    scrollWindow(320)
    expect(heard).toHaveBeenCalledTimes(1)
    expect(heard).toHaveBeenLastCalledWith(320)
  })

  it('opens at its top, before anything in it looks at where it is, and is come back to where it was left', async () => {
    const user = userEvent.setup()
    renderApp()
    scrollWindow(740)
    await user.click(screen.getByText('Customers', { selector: 'button' }))
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Customers')
    expect(opened).toHaveBeenLastCalledWith('Customers', 0)
    // Its picture, as the browser changes the page, is drawn from where it was.
    expect(root.style.getPropertyValue('--ioiti-page-left-at')).toBe('740px')
    // The browser tells of it later: the page left was read down to 740 all the same.
    scrollWindow(0)
    scrollWindow(90)
    await user.click(screen.getByText('Back'))
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Orders')
    expect(root.scrollTop).toBe(740)
  })

  it('stays where it is as its query changes', async () => {
    const user = userEvent.setup()
    renderApp()
    scrollWindow(740)
    await user.click(screen.getByText('The late ones'))
    expect(root.scrollTop).toBe(740)
  })

  it('stays as far down as the phone is turned, and turned back', () => {
    renderApp()
    scrollWindow(740)
    phone.turn(false)
    expect(main()).toHaveClass('overflow-y-auto')
    expect(main().scrollTop).toBe(740)
    main().scrollTop = 500
    fireEvent.scroll(main())
    phone.turn(true)
    expect(root.scrollTop).toBe(500)
  })

  it('holds still under what the bar holds', async () => {
    const user = userEvent.setup()
    renderApp()
    await user.click(screen.getByRole('button', { name: /^Navigation, / }))
    await screen.findByRole('dialog', { name: 'Navigation' })
    expect(document.body.style.overflow).toBe('hidden')
    await user.keyboard('{Escape}')
    expect(document.body.style.overflow).toBe('')
  })

  it('has nothing fixed as large as the window, which Safari would take the colour of for the places of its own bar', () => {
    renderApp()
    const fixed = [...document.querySelectorAll('.fixed')]
    expect(fixed).toContain(screen.getByRole('banner'))
    for (const layer of fixed) expect(layer).not.toHaveClass('inset-0')
  })
})

describe('a shell drawn in the page of another one', () => {
  function Demo() {
    const frame = useRef<HTMLDivElement>(null)
    const [pathname] = useState('/orders')
    return (
      <div ref={frame} data-testid="box">
        <AppShell menu={MENU} pathname={pathname} phoneBar tabTitle={false} className="h-full">
          <Page title="A demo" />
        </AppShell>
      </div>
    )
  }

  it('scrolls in its box, its bar in it, the window left to the page around it', () => {
    render(
      <IoitiProvider appName="Shop">
        <MemoryRouter>
          <AppShell menu={MENU} pathname="/orders" phoneBar>
            <Demo />
          </AppShell>
        </MemoryRouter>
      </IoitiProvider>,
    )
    const box = within(screen.getByTestId('box'))
    expect(box.getByRole('main')).toHaveClass('overflow-y-auto')
    act(() => scrollWindow(200))
    expect(heard).not.toHaveBeenCalled()
    expect(box.getByRole('main').parentElement!.querySelector('header')).toHaveClass('absolute')
  })
})
