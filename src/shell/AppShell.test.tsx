import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { LogOut, TriangleAlert } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Link, MemoryRouter, Route, Routes, useLocation } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { expectAccessible } from '../../test/a11y.js'
import { IoitiProvider } from '../components/IoitiProvider.js'
import type { MessagesOverride } from '../components/locale-context.js'
import { PageHeader } from '../components/Panel.js'
import { fr } from '../locales/fr.js'
import { RouterAppShell } from '../react-router/RouterAppShell.js'
import { RouterRoot } from '../react-router/RouterRoot.js'
import { MENU } from '../test/menu.js'
import { AppShell, SidebarFooterButton } from './AppShell.js'
import type { Menu } from './navigation.js'
import { NotFoundPage } from './NotFoundState.js'
import { StateChip } from './StateChip.js'

function Address() {
  const location = useLocation()
  return <output aria-label="address">{location.pathname + location.search}</output>
}

interface Options {
  /** The page shown. */
  path?: string
  chips?: ReactNode
  end?: ReactNode
  onSignOut?: () => void
  menu?: Menu
  collapsedStorageKey?: string
  /** The provider's locale and words. */
  locale?: string
  messages?: MessagesOverride
}

/** An application on React Router, as the starter template builds one. */
function renderShell({ path = '/orders', chips, end, onSignOut, menu = MENU, collapsedStorageKey, locale, messages }: Options = {}) {
  return render(
    <IoitiProvider appName="Test App" locale={locale} messages={messages}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route element={<RouterRoot />}>
            <Route
              element={
                <RouterAppShell
                  menu={menu}
                  appDetail="v1.2.0"
                  collapsedStorageKey={collapsedStorageKey}
                  topBarChips={chips}
                  topBarEnd={end}
                  sidebarFooter={onSignOut && <SidebarFooterButton icon={<LogOut />} label="Sign out" onClick={onSignOut} />}
                />
              }
            >
              <Route index element={<PageHeader title="Dashboard" />} />
              <Route path="orders" element={<h1>Orders</h1>} />
              <Route
                path="library/assets/:key"
                element={
                  <>
                    <PageHeader title="Blue logo" />
                    <Link to="/orders">To the orders</Link>
                    <Link to="?side=back">The back</Link>
                  </>
                }
              />
              <Route
                path="reports/:id/days/:day"
                element={<PageHeader title="9 Oct 2026" parents={[{ label: 'October report', href: '/reports/r1' }]} />}
              />
              <Route
                path="customers/:id/exceptions"
                element={<PageHeader title="Acme (1024)" name="Exceptions" parents={[{ label: 'Acme (1024)', href: '/customers/1024' }]} />}
              />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Route>
        </Routes>
        <Address />
      </MemoryRouter>
    </IoitiProvider>,
  )
}

describe('the top bar', () => {
  it('carries the button that chooses the theme, on every page', async () => {
    renderShell()

    expect(await screen.findByRole('button', { name: /^Theme:/ })).toBeInTheDocument()
  })

  it('ends with what the application puts there, in place of the theme button', () => {
    renderShell({ end: <button type="button">Search</button> })

    expect(screen.getByRole('button', { name: 'Search' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /^Theme:/ })).not.toBeInTheDocument()
  })

  it('says on every page a state not to miss, and links to where it is dealt with', () => {
    renderShell({
      chips: (
        <StateChip
          href="/settings"
          tone="warning"
          icon={<TriangleAlert className="size-3.5" aria-hidden />}
          label="Restart needed"
          hint="The services run an older configuration: restart them from the settings."
        />
      ),
    })

    const chip = screen.getByRole('link', { name: 'Restart needed' })
    expect(chip).toHaveAttribute('href', '/settings')
    // Named by what it is, described by what it means (its hint, on hover, focus and a tap).
    expect(chip).toHaveAccessibleDescription(/older configuration/)
  })

  it('says good news not to miss in the success colour, still a link to where it goes on', () => {
    renderShell({
      chips: <StateChip href="/changes" tone="success" icon={<TriangleAlert className="size-3.5" aria-hidden />} label="Approved" hint="Your pull request was approved: it can be merged." />,
    })

    const chip = screen.getByRole('link', { name: 'Approved' })
    expect(chip).toHaveAttribute('href', '/changes')
    expect(chip).toHaveClass('text-positive', 'bg-positive/5')
  })

  it('unfolds a state that comes in front of the reader, and has the ones of its first draw there', async () => {
    const state = (label: string) => <StateChip key={label} href={`/${label}`} tone="danger" icon={null} label={label} hint={`What ${label} means`} />
    function Application() {
      const [down, setDown] = useState(false)
      return (
        <AppShell menu={MENU} pathname="/orders" topBarChips={[state('first'), down && state('second')]}>
          <button type="button" onClick={() => setDown(true)}>
            It breaks
          </button>
        </AppShell>
      )
    }
    render(
      <IoitiProvider appName="Test App">
        <Application />
      </IoitiProvider>,
    )
    const frame = (label: string) => screen.getByRole('link', { name: label }).closest('.shrink-0:not(a)')
    expect(frame('first')).toHaveStyle({ width: 'auto', opacity: '1' })
    expect(frame('first')).not.toHaveClass('overflow-hidden')

    act(() => screen.getByRole('button', { name: 'It breaks' }).click())
    expect(frame('second')).toHaveStyle({ width: '0px', opacity: '0' })
    expect(frame('second')).toHaveClass('overflow-hidden')
    // At rest it is cut no more: a ring of focus is drawn around it.
    await waitFor(() => expect(frame('second')).not.toHaveClass('overflow-hidden'))
    expect(frame('second')).toHaveStyle({ width: 'auto', opacity: '1' })
  })
})

/** Both forms of the trail are rendered here (no CSS): the whole one, then its last two steps. */
const trails = () => screen.getAllByRole('navigation', { name: 'Breadcrumb' })
const wholeTrail = () => within(trails()[0])
const shortTrail = () => within(trails()[1])
const isCurrent = (element: HTMLElement) => element.closest('[aria-current="page"]') !== null

describe('a whole trail the top bar has no room for', () => {
  // jsdom lays nothing out: the room the top bar leaves the trail, each step and each name are given a width here,
  // and the ResizeObserver is one the test calls.
  let room = 1000
  let observers: (() => void)[] = []
  beforeEach(() => {
    room = 1000
    observers = []
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(callback: () => void) {
          observers.push(callback)
        }
        observe() {}
        unobserve() {}
        disconnect() {}
      },
    )
    // Each step 80 px wide, each name whole (120 px); the room as the test sets it.
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue({ width: 80 } as DOMRect)
    vi.spyOn(Element.prototype, 'scrollWidth', 'get').mockReturnValue(120)
    vi.spyOn(Element.prototype, 'clientWidth', 'get').mockImplementation(function (this: Element) {
      return this.hasAttribute('data-crumb-name') ? 120 : room
    })
  })
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  const resized = (width: number) => {
    room = width
    act(() => {
      for (const observer of observers) observer()
    })
  }

  it('gives way to its last two steps, out of sight and of reach, and comes back once there is room again', async () => {
    renderShell()
    // Home and Work before the page (80 px each), the page's step: 240 px are needed.
    expect(await screen.findAllByRole('navigation', { name: 'Breadcrumb' })).toHaveLength(2)

    resized(200)
    const shown = screen.getAllByRole('navigation', { name: 'Breadcrumb' })
    expect(shown).toHaveLength(1)
    expect(within(shown[0]).getByText('Work')).toBeInTheDocument()
    expect(within(shown[0]).queryByText('Home')).not.toBeInTheDocument()
    const whole = screen.getByRole('link', { name: 'Home', hidden: true }).closest('[inert]')
    expect(whole).toHaveAttribute('aria-hidden', 'true')

    resized(240)
    expect(screen.getAllByRole('navigation', { name: 'Breadcrumb' })).toHaveLength(2)
    expect(document.querySelector('[inert]')).toBeNull()
  })
})

describe('where the page is, in the top bar', () => {
  it('is said on every page: the section, which is no link, then the page, from Home', async () => {
    renderShell()

    expect(await wholeTrail().findByRole('link', { name: 'Home' })).toHaveAttribute('href', '/')
    expect(wholeTrail().getByText('Work')).toBeInTheDocument()
    expect(wholeTrail().queryByRole('link', { name: 'Work' })).not.toBeInTheDocument()
    expect(isCurrent(wholeTrail().getByText('Orders'))).toBe(true)
    // A narrow screen has room for the last two steps.
    expect(shortTrail().getByText('Work')).toBeInTheDocument()
    expect(isCurrent(shortTrail().getByText('Orders'))).toBe(true)
    expect(shortTrail().queryByText('Home')).not.toBeInTheDocument()
  })

  it('is Home alone on the page at /', async () => {
    renderShell({ path: '/' })

    expect(await screen.findByRole('heading', { level: 1, name: 'Dashboard' })).toBeInTheDocument()
    expect(wholeTrail().getAllByRole('listitem')).toHaveLength(1)
    expect(isCurrent(wholeTrail().getByText('Home'))).toBe(true)
  })

  it('leads from a deeper page back through the pages it names, to its page of the menu', async () => {
    renderShell({ path: '/reports/r1/days/2026-10-09' })

    expect(isCurrent(await wholeTrail().findByText('9 Oct 2026'))).toBe(true)
    expect(wholeTrail().getByRole('link', { name: 'Reports' })).toHaveAttribute('href', '/reports')
    expect(wholeTrail().getByRole('link', { name: 'October report' })).toHaveAttribute('href', '/reports/r1')
    // On a narrow screen, the way back to the report stays.
    expect(shortTrail().getByRole('link', { name: 'October report' })).toHaveAttribute('href', '/reports/r1')
    expect(isCurrent(shortTrail().getByText('9 Oct 2026'))).toBe(true)
    expect(document.title).toBe('9 Oct 2026 · Test App')
  })

  it('ends with the name a page is given for, under the record its heading names', async () => {
    renderShell({ path: '/customers/1024/exceptions' })

    expect(isCurrent(await wholeTrail().findByText('Exceptions'))).toBe(true)
    expect(wholeTrail().getByRole('link', { name: 'Customers' })).toHaveAttribute('href', '/customers')
    expect(wholeTrail().getByRole('link', { name: 'Acme (1024)' })).toHaveAttribute('href', '/customers/1024')
    // The heading keeps the record; the trail and the tab say which of its pages is shown.
    expect(screen.getByRole('heading', { level: 1, name: 'Acme (1024)' })).toBeInTheDocument()
    expect(document.title).toBe('Exceptions · Test App')
  })

  it('forgets the name of a page left behind', async () => {
    const user = userEvent.setup()
    renderShell({ path: '/library/assets/blue-logo' })
    expect(isCurrent(await wholeTrail().findByText('Blue logo'))).toBe(true)
    expect(wholeTrail().getByRole('link', { name: 'Assets' })).toHaveAttribute('href', '/library/assets')

    await user.click(screen.getByRole('link', { name: 'To the orders' }))

    expect(isCurrent(await wholeTrail().findByText('Orders'))).toBe(true)
    expect(screen.queryByText('Blue logo')).not.toBeInTheDocument()
  })

  it('says of an address that is no page that there is none', async () => {
    renderShell({ path: '/orders/nothing' })

    expect(isCurrent(await wholeTrail().findByText('Page not found'))).toBe(true)
    expect(wholeTrail().getByRole('link', { name: 'Orders' })).toHaveAttribute('href', '/orders')
    expect(screen.getByRole('heading', { level: 1, name: 'There is no page here.' })).toBeInTheDocument()
    expect(within(screen.getByRole('region', { name: 'There is no page here.' })).getByText('/orders/nothing')).toBeInTheDocument()
    expect(document.title).toBe('Page not found · Test App')
    // The way out is a link too, and so is the page of the menu the address was under.
    expect(screen.getByRole('link', { name: 'Back to home' })).toHaveAttribute('href', '/')
    const suggestions = within(screen.getByRole('navigation', { name: 'Helpful links' }))
    expect(suggestions.getByRole('link', { name: /^Orders/ })).toHaveAttribute('href', '/orders')
  })

  it('suggests nothing for an address under no page of the menu', async () => {
    renderShell({ path: '/nowhere' })

    expect(await screen.findByRole('heading', { level: 1, name: 'There is no page here.' })).toBeInTheDocument()
    expect(screen.queryByRole('navigation', { name: 'Helpful links' })).not.toBeInTheDocument()
  })

  it('goes back a step in the history from a page that is none', async () => {
    const user = userEvent.setup()
    render(
      <IoitiProvider>
        <MemoryRouter initialEntries={['/orders', '/orders/nothing']} initialIndex={1}>
          <Routes>
            <Route element={<RouterRoot />}>
              <Route element={<RouterAppShell menu={MENU} />}>
                <Route path="orders" element={<h1>Orders</h1>} />
                <Route path="*" element={<NotFoundPage />} />
              </Route>
            </Route>
          </Routes>
        </MemoryRouter>
      </IoitiProvider>,
    )

    await user.click(screen.getByRole('button', { name: 'Previous page' }))

    expect(await screen.findByRole('heading', { level: 1, name: 'Orders' })).toBeInTheDocument()
  })
})

describe('the menu', () => {
  it('is made of links, each opening its page here, or in another tab', async () => {
    const user = userEvent.setup()
    renderShell({ path: '/' })
    const menu = within(await screen.findByRole('navigation', { name: 'Main' }))

    // An address each: what a right click offers to open in another tab.
    for (const entry of MENU.entries) expect(menu.getByRole('link', { name: entry.label })).toHaveAttribute('href', entry.path)
    expect(menu.getByRole('link', { name: 'Dashboard' })).toHaveAttribute('aria-current', 'page')

    // A click with Ctrl or ⌘ is the browser's, for another tab: this one stays where it is.
    await user.keyboard('{Control>}')
    await user.click(menu.getByRole('link', { name: 'Orders' }))
    await user.keyboard('{/Control}')
    expect(screen.getByRole('heading', { level: 1, name: 'Dashboard' })).toBeInTheDocument()

    await user.click(menu.getByRole('link', { name: 'Orders' }))
    expect(await screen.findByRole('heading', { name: 'Orders' })).toBeInTheDocument()
    expect(menu.getByRole('link', { name: 'Orders' })).toHaveAttribute('aria-current', 'page')
  })
})

describe('the sidebar', () => {
  it('names the application at its top, with a line under the name', () => {
    renderShell()

    expect(screen.getByText('Test App')).toBeInTheDocument()
    expect(screen.getByText('v1.2.0')).toBeInTheDocument()
  })

  it('carries the application\'s own action at its foot', async () => {
    const user = userEvent.setup()
    const onSignOut = vi.fn()
    renderShell({ onSignOut })

    await user.click(screen.getByRole('button', { name: 'Sign out' }))

    expect(onSignOut).toHaveBeenCalledOnce()
  })

  describe('collapsed and expanded from the keyboard', () => {
    // A wide window: the keys collapse the sidebar (a narrow one opens its drawer).
    beforeEach(() => {
      vi.stubGlobal(
        'matchMedia',
        vi.fn((query: string) => ({
          matches: query.includes('min-width'),
          media: query,
          addListener: () => {},
          removeListener: () => {},
          addEventListener: () => {},
          removeEventListener: () => {},
        })),
      )
    })
    afterEach(() => {
      vi.unstubAllGlobals()
      vi.restoreAllMocks()
    })

    const keysOf = (button: HTMLElement) => Array.from(button.querySelectorAll('kbd kbd')).map((key) => key.textContent)

    it('with Ctrl B where the computer is not Apple\'s, as its button says', async () => {
      // jsdom names no platform: mod is Ctrl.
      const user = userEvent.setup()
      renderShell()
      const collapse = screen.getByRole('button', { name: 'Collapse sidebar' })
      expect(keysOf(collapse)).toEqual(['Ctrl', 'B'])
      expect(collapse).toHaveAttribute('aria-keyshortcuts', 'Control+B')

      await user.keyboard('{Meta>}b{/Meta}')
      expect(screen.getByRole('button', { name: 'Collapse sidebar' })).toBeInTheDocument()
      await user.keyboard('{Control>}b{/Control}')
      expect(screen.getByRole('button', { name: 'Expand sidebar' })).toBeInTheDocument()
      await user.keyboard('{Control>}b{/Control}')
      expect(screen.getByRole('button', { name: 'Collapse sidebar' })).toBeInTheDocument()
    })

    it('with ⌘B on an Apple computer', async () => {
      vi.spyOn(navigator, 'platform', 'get').mockReturnValue('MacIntel')
      const user = userEvent.setup()
      renderShell()
      const collapse = screen.getByRole('button', { name: 'Collapse sidebar' })
      expect(keysOf(collapse)).toEqual(['⌘Command', 'B'])
      expect(collapse).toHaveAttribute('aria-keyshortcuts', 'Meta+B')

      await user.keyboard('{Control>}b{/Control}')
      expect(screen.getByRole('button', { name: 'Collapse sidebar' })).toBeInTheDocument()
      await user.keyboard('{Meta>}b{/Meta}')
      expect(screen.getByRole('button', { name: 'Expand sidebar' })).toBeInTheDocument()
    })

    it('opens as the reader left it, where the application gives a key to keep it under', async () => {
      window.localStorage.clear()
      const user = userEvent.setup()
      const first = renderShell({ collapsedStorageKey: 'app.sidebar.collapsed' })
      await user.click(screen.getByRole('button', { name: 'Collapse sidebar' }))
      expect(window.localStorage.getItem('app.sidebar.collapsed')).toBe('true')
      first.unmount()

      const second = renderShell({ collapsedStorageKey: 'app.sidebar.collapsed' })
      expect(screen.getByRole('button', { name: 'Expand sidebar' })).toBeInTheDocument()
      second.unmount()

      // Without a key, nothing is kept: it opens as it always does.
      renderShell()
      expect(screen.getByRole('button', { name: 'Collapse sidebar' })).toBeInTheDocument()
      window.localStorage.clear()
    })
  })
})

/** A menu whose first and last sections have no heading, its tools folded under theirs, its trail without sections. */
const FOLDING: Menu = {
  sections: [{ id: 'Main', title: false }, { id: 'Tools', foldable: true }, { id: 'Admin', title: false }],
  trailSections: false,
  entries: [
    { id: 'dashboard', path: '/', label: 'Dashboard', section: 'Main' },
    { id: 'orders', path: '/orders', label: 'Orders', section: 'Main' },
    { id: 'reports', path: '/reports', label: 'Reports', section: 'Tools', badge: 3 },
    { id: 'assets', path: '/library/assets', label: 'Assets', section: 'Tools' },
    { id: 'settings', path: '/settings', label: 'Settings', section: 'Admin' },
  ],
}
const FOLDS_KEY = 'ioiti-ui.sidebar.folded'

describe('a sidebar whose sections say more than their names', () => {
  beforeEach(() => window.localStorage.clear())

  it('draws a section without heading, and folds a foldable one until the reader unfolds it, then remembers it', async () => {
    const user = userEvent.setup()
    const { unmount } = renderShell({ menu: FOLDING })
    const menu = within(await screen.findByRole('navigation', { name: 'Main' }))

    expect(menu.queryByText('Main')).not.toBeInTheDocument()
    expect(menu.queryByText('Admin')).not.toBeInTheDocument()
    expect(menu.getByRole('link', { name: 'Settings' })).toHaveAttribute('href', '/settings')
    // Folded, its heading says that an entry under it has a count.
    const tools = menu.getByRole('button', { name: 'Tools, with counts' })
    expect(tools).toHaveAttribute('aria-expanded', 'false')
    expect(menu.queryByRole('link', { name: /Reports/ })).not.toBeInTheDocument()

    await user.click(tools)
    expect(menu.getByRole('button', { name: 'Tools' })).toHaveAttribute('aria-expanded', 'true')
    expect(menu.getByRole('link', { name: /Reports/ })).toHaveAttribute('href', '/reports')
    expect(JSON.parse(window.localStorage.getItem(FOLDS_KEY) ?? '{}')).toEqual({ Tools: false })

    // The next visit finds it as it was left.
    unmount()
    renderShell({ menu: FOLDING })
    expect(within(screen.getByRole('navigation', { name: 'Main' })).getByRole('button', { name: 'Tools' })).toHaveAttribute(
      'aria-expanded',
      'true',
    )
  })

  it('unfolds by itself the section of the page shown, the reader\'s choice kept as it was', async () => {
    window.localStorage.setItem(FOLDS_KEY, JSON.stringify({ Tools: true }))
    renderShell({ menu: FOLDING, path: '/library/assets/blue-logo' })
    const menu = within(await screen.findByRole('navigation', { name: 'Main' }))

    expect(menu.getByRole('button', { name: 'Tools' })).toHaveAttribute('aria-expanded', 'true')
    expect(menu.getByRole('link', { name: 'Assets' })).toHaveAttribute('aria-current', 'page')
    expect(JSON.parse(window.localStorage.getItem(FOLDS_KEY) ?? '{}')).toEqual({ Tools: true })
  })

  it('works the same where the browser keeps nothing', async () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('denied')
    })
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('denied')
    })
    const user = userEvent.setup()
    renderShell({ menu: FOLDING })
    const menu = within(await screen.findByRole('navigation', { name: 'Main' }))

    await user.click(menu.getByRole('button', { name: 'Tools, with counts' }))
    expect(menu.getByRole('link', { name: 'Assets' })).toBeInTheDocument()
    vi.restoreAllMocks()
  })

  it('leads from Home to the page without the section of its entry, when the menu says so', async () => {
    renderShell({ menu: FOLDING, path: '/library/assets/blue-logo' })

    expect(isCurrent(await wholeTrail().findByText('Blue logo'))).toBe(true)
    expect(wholeTrail().getByRole('link', { name: 'Assets' })).toHaveAttribute('href', '/library/assets')
    expect(wholeTrail().queryByText('Tools')).not.toBeInTheDocument()
    expect(wholeTrail().getAllByRole('listitem')).toHaveLength(3)
  })
})

describe('scrolling', () => {
  it('opens another page at its top, and leaves a page where it is when only its query changes', async () => {
    const user = userEvent.setup()
    renderShell({ path: '/library/assets/blue-logo' })
    await screen.findByRole('heading', { name: 'Blue logo' })
    const main = screen.getByRole('main')

    main.scrollTop = 600
    await user.click(screen.getByRole('link', { name: 'The back' }))
    expect(main.scrollTop).toBe(600)

    await user.click(screen.getByRole('link', { name: 'To the orders' }))
    await screen.findByRole('heading', { name: 'Orders' })
    // Another page, another frame: at its top.
    expect(screen.getByRole('main')).not.toBe(main)
    expect(screen.getByRole('main').scrollTop).toBe(0)
  })

  describe('a page taller than its frame', () => {
    // jsdom lays nothing out: the page's frame shows 600 px of a page 2,000 px tall.
    beforeEach(() => {
      vi.spyOn(Element.prototype, 'clientHeight', 'get').mockImplementation(function (this: Element) {
        return this.tagName === 'MAIN' ? 600 : 0
      })
      vi.spyOn(Element.prototype, 'scrollHeight', 'get').mockImplementation(function (this: Element) {
        return this.tagName === 'MAIN' ? 2000 : 0
      })
    })
    afterEach(() => {
      vi.restoreAllMocks()
    })

    it('is reached through its controls, and is a stop of the keyboard itself where it holds none', async () => {
      const user = userEvent.setup()
      renderShell({ path: '/library/assets/blue-logo' })
      await screen.findByRole('heading', { name: 'Blue logo' })
      expect(screen.getByRole('main')).not.toHaveAttribute('tabindex')

      // Another page, another frame: a heading alone, which the keyboard scrolls from the frame itself.
      await user.click(screen.getByRole('link', { name: 'To the orders' }))
      await screen.findByRole('heading', { name: 'Orders' })
      const main = screen.getByRole('main')
      expect(main).toHaveAttribute('tabindex', '0')
      // A landmark already: no region, no name of its own.
      expect(main).not.toHaveAttribute('role')
      expect(main).not.toHaveAttribute('aria-label')
    })

    it('keeps its stop once the skip link has given it the focus and the focus has gone on', async () => {
      const user = userEvent.setup()
      renderShell()
      const main = await screen.findByRole('main')
      expect(main).toHaveAttribute('tabindex', '0')

      await user.tab()
      await user.keyboard('{Enter}')
      expect(main).toHaveFocus()
      await user.tab()
      expect(main).not.toHaveFocus()
      expect(main).toHaveAttribute('tabindex', '0')
    })
  })

  it('never slides a page sideways: what stands beyond its edges is cut', async () => {
    renderShell()

    // Clipped, not a frame of its own that scrolls: what sticks to the top of the page still does.
    const page = (await screen.findByRole('main')).firstElementChild
    expect(page).toHaveClass('relative', 'overflow-x-clip')
    expect(page).not.toHaveClass('overflow-x-hidden')
    expect(page).not.toHaveClass('overflow-x-auto')
  })
})

describe('without a router', () => {
  it('draws the same shell, its links plain ones, for the address it is given', () => {
    render(
      <IoitiProvider appName="Test App">
        <AppShell menu={MENU} pathname="/library/assets/blue-logo">
          <PageHeader title="Blue logo" />
        </AppShell>
      </IoitiProvider>,
    )

    const menu = within(screen.getByRole('navigation', { name: 'Main' }))
    expect(menu.getByRole('link', { name: 'Assets' })).toHaveAttribute('aria-current', 'page')
    expect(wholeTrail().getByRole('link', { name: 'Assets' })).toHaveAttribute('href', '/library/assets')
    expect(isCurrent(wholeTrail().getByText('Blue logo'))).toBe(true)
  })

  it('lets the keyboard skip past the menu to the page, its first stop', async () => {
    const user = userEvent.setup()
    renderShell()

    await user.tab()
    const skip = screen.getByRole('link', { name: 'Skip to the page' })
    expect(skip).toHaveFocus()
    await user.keyboard('{Enter}')
    expect(screen.getByRole('main')).toHaveFocus()
    expect(screen.getByLabelText('address')).toHaveTextContent('/orders')
  })
})

describe("the page's frame", () => {
  function Draft() {
    const [text, setText] = useState('')
    return <input aria-label="Draft" value={text} onChange={(event) => setText(event.target.value)} />
  }
  // `/orders/:id` is a sheet over the orders: the same page.
  const pageOf = (pathname: string) => pathname.replace(/^\/orders\/.*/, '/orders')
  const shell = (pathname: string) => (
    <IoitiProvider appName="Test App">
      <AppShell menu={MENU} pathname={pathname} pageOf={pageOf}>
        <Draft />
      </AppShell>
    </IoitiProvider>
  )

  it('keeps the page as it is between two addresses of it, and starts another page afresh', async () => {
    const user = userEvent.setup()
    const { rerender } = render(shell('/orders'))
    await user.type(screen.getByRole('textbox', { name: 'Draft' }), 'kept')

    rerender(shell('/orders/o-7'))
    expect(screen.getByRole('textbox', { name: 'Draft' })).toHaveValue('kept')

    rerender(shell('/settings'))
    expect(screen.getByRole('textbox', { name: 'Draft' })).toHaveValue('')
  })
})


describe('another page', () => {
  const root = document.documentElement
  /** What a browser was asked to move: jsdom, which draws nothing, has no `animate`. */
  const asked: { block: Element; from: Keyframe; delay: number | undefined }[] = []

  beforeEach(() => {
    asked.length = 0
    Element.prototype.animate = function (this: Element, frames: Keyframe[], options: KeyframeAnimationOptions) {
      asked.push({ block: this, from: frames[0], delay: options.delay })
      return { cancel: () => {}, onfinish: null } as unknown as Animation
    } as Element['animate']
    // jsdom has no view transitions: here every change of page is in one.
    vi.spyOn(root, 'matches').mockImplementation((selector) => selector === ':active-view-transition')
  })
  afterEach(() => {
    vi.restoreAllMocks()
    Reflect.deleteProperty(Element.prototype, 'animate')
    root.removeAttribute('data-page-way')
    root.removeAttribute('data-reduced-motion')
  })

  const goTo = async (user: ReturnType<typeof userEvent.setup>, name: string) => {
    asked.length = 0
    await user.click(screen.getAllByRole('link', { name })[0])
  }

  it('comes from where it stands beside the one left, its blocks one after the other', async () => {
    const user = userEvent.setup()
    renderShell({ path: '/library/assets/blue-logo' })

    await goTo(user, 'To the orders')
    expect(await screen.findByRole('heading', { name: 'Orders' })).toBeInTheDocument()
    // Orders is above Assets in the menu.
    expect(root).toHaveAttribute('data-page-way', 'above')
    expect(asked.map(({ block, from }) => [block.textContent, from.translate])).toEqual([['Orders', '0px -12px']])

    await goTo(user, 'Dashboard')
    expect(root).toHaveAttribute('data-page-way', 'above')
  })

  it('stays where it is as its query alone changes', async () => {
    const user = userEvent.setup()
    renderShell({ path: '/library/assets/blue-logo' })
    await goTo(user, 'The back')
    expect(screen.getByLabelText('address')).toHaveTextContent('/library/assets/blue-logo?side=back')
    expect(asked).toEqual([])
    expect(root).not.toHaveAttribute('data-page-way')
  })

  it('arrives without moving where motion is reduced, and at once where the browser changes it so', async () => {
    const user = userEvent.setup()
    renderShell({ path: '/library/assets/blue-logo' })
    // As IoitiProvider writes it.
    root.dataset.reducedMotion = 'always'
    await goTo(user, 'To the orders')
    expect(root).not.toHaveAttribute('data-page-way')
    expect(asked).toEqual([])

    root.removeAttribute('data-reduced-motion')
    vi.mocked(root.matches).mockReturnValue(false)
    await goTo(user, 'Dashboard')
    expect(root).not.toHaveAttribute('data-page-way')
    expect(asked).toEqual([])
  })
})

describe('a part of a page an address shows (#part)', () => {
  const scrolled: string[] = []
  beforeEach(() => {
    scrolled.length = 0
    // jsdom scrolls nothing: what the shell asks is written down.
    Element.prototype.scrollIntoView = function (this: Element) {
      scrolled.push(this.id)
    }
  })
  afterEach(() => {
    delete (Element.prototype as Partial<Element>).scrollIntoView
  })

  function Late() {
    const [shown, setShown] = useState(false)
    return shown ? (
      <h2 id="late">Late orders</h2>
    ) : (
      <button type="button" onClick={() => setShown(true)}>
        Load
      </button>
    )
  }

  function renderParts(path: string) {
    return render(
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route element={<RouterAppShell menu={MENU} shortcutsDialog={false} />}>
            <Route path="customers" element={<Link to="/orders#late">The late orders</Link>} />
            <Route path="orders" element={<Late />} />
            <Route path="timing" element={<h2 id="by-day">By day</h2>} />
          </Route>
        </Routes>
      </MemoryRouter>,
    )
  }

  it('is scrolled to on the page loaded with it, and outlined for a moment', () => {
    renderParts('/timing#by-day')
    expect(scrolled).toEqual(['by-day'])
    expect(screen.getByRole('heading', { name: 'By day' })).toHaveAttribute('data-landed')
    // Its outline is not cut by the frame's edge: the frame stops it where the page's first part stands.
    expect(screen.getByRole('main')).toHaveClass('scroll-pt-4', 'sm:scroll-pt-6')
  })

  it('is outlined again as the same link is followed again, which changes no address; not from another link', async () => {
    const user = userEvent.setup()
    window.history.replaceState(null, '', '/timing#by-day')
    render(
      <AppShell menu={MENU} pathname="/timing" hash="#by-day" shortcutsDialog={false}>
        <a href="#by-day">By day, below</a>
        <a href="#elsewhere">Elsewhere</a>
        <a href="#by-day" onClick={(event) => event.preventDefault()}>
          Scrolled there by its own code
        </a>
        <h2 id="by-day">By day</h2>
      </AppShell>,
    )
    const part = screen.getByRole('heading', { name: 'By day' })
    const again = vi.spyOn(part, 'setAttribute')
    await user.click(screen.getByRole('link', { name: 'By day, below' }))
    expect(again).toHaveBeenCalledWith('data-landed', '')
    again.mockClear()
    await user.click(screen.getByRole('link', { name: 'Scrolled there by its own code' }))
    await user.click(screen.getByRole('link', { name: 'Elsewhere' }))
    expect(again).not.toHaveBeenCalled()
    window.history.replaceState(null, '', '/')
  })

  it('is scrolled to from a link on another page, once the page has drawn it', async () => {
    renderParts('/customers')
    await userEvent.click(screen.getByRole('link', { name: 'The late orders' }))
    expect(scrolled).toEqual([])
    await userEvent.click(await screen.findByRole('button', { name: 'Load' }))
    expect(await screen.findByRole('heading', { name: 'Late orders' })).toBeInTheDocument()
    await vi.waitFor(() => expect(scrolled).toEqual(['late']))
    expect(screen.getByRole('heading', { name: 'Late orders' })).toHaveAttribute('data-landed')
  })
})

describe('the frame', () => {
  it('fills the window, or the box it is given', () => {
    const { container } = render(
      <AppShell menu={MENU} pathname="/orders" className="h-full" shortcutsDialog={false}>
        <h1>Orders</h1>
      </AppShell>,
    )
    expect(container.firstElementChild).toHaveClass('h-full')
    expect(container.firstElementChild).not.toHaveClass('h-dvh')
  })
})

/** The test menu, a tab of Orders kept in the query under it. */
const TABBED: Menu = {
  ...MENU,
  entries: [...MENU.entries, { id: 'late', path: '/orders?tab=late', label: 'Late orders', section: 'Work', parent: 'orders' }],
}

describe("a page's tab kept in the query", () => {
  it("is the entry of the menu the router's query says, in the sidebar and in the trail", async () => {
    const user = userEvent.setup()
    renderShell({ menu: TABBED, path: '/orders?tab=late' })
    const menu = within(await screen.findByRole('navigation', { name: 'Main' }))

    const late = menu.getByRole('link', { name: 'Late orders' })
    expect(late).toHaveAttribute('href', '/orders?tab=late')
    expect(late).toHaveAttribute('aria-current', 'page')
    expect(menu.getByRole('link', { name: 'Orders' })).not.toHaveAttribute('aria-current')
    expect(isCurrent(await wholeTrail().findByText('Late orders'))).toBe(true)
    expect(wholeTrail().getByRole('link', { name: 'Orders' })).toHaveAttribute('href', '/orders')

    // The page without the tab is its parent's.
    await user.click(menu.getByRole('link', { name: 'Orders' }))
    expect(screen.getByRole('status', { name: 'address' }).textContent).toBe('/orders')
    expect(menu.getByRole('link', { name: 'Orders' })).toHaveAttribute('aria-current', 'page')
    expect(menu.getByRole('link', { name: 'Late orders' })).not.toHaveAttribute('aria-current')
  })
})

describe("a phone's drawer", () => {
  it('takes the focus on the page shown, keeps it, closes on Escape and gives it back to its button', async () => {
    const user = userEvent.setup()
    renderShell({ path: '/orders' })
    const trigger = screen.getByRole('button', { name: 'Open navigation' })
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    await user.click(trigger)
    const drawer = screen.getByRole('dialog', { name: 'Navigation' })
    expect(trigger).toHaveAttribute('aria-expanded', 'true')
    expect(trigger).toHaveAttribute('aria-controls', drawer.id)
    expect(drawer.closest('main, header')).toBeNull()
    expect(within(drawer).getByRole('link', { current: 'page' })).toHaveFocus()
    await expectAccessible(drawer)
    for (let step = 0; step < 24; step += 1) {
      await user.tab()
      expect(drawer).toContainElement(document.activeElement as HTMLElement)
    }
    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Navigation' })).toBeNull())
    expect(trigger).toHaveFocus()
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
  })

  it('closes from its close button, the first control a screen reader meets in it', async () => {
    const user = userEvent.setup()
    renderShell({ path: '/orders' })
    await user.click(screen.getByRole('button', { name: 'Open navigation' }))
    const drawer = screen.getByRole('dialog', { name: 'Navigation' })
    const close = within(drawer).getByRole('button', { name: 'Close navigation' })
    expect(within(drawer).getAllByRole('button')[0]).toBe(close)
    await user.click(close)
    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Navigation' })).toBeNull())
    expect(screen.getByRole('button', { name: 'Open navigation' })).toHaveFocus()
  })
})

describe('a page that throws', () => {
  function Broken(): never {
    throw new Error('The page drew nothing')
  }

  it('shows what went wrong in its place, the shell kept, and another page clears it', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const onError = vi.fn()
    const shell = (path: string, page: ReactNode) => (
      <IoitiProvider appName="Test App" onError={onError}>
        <AppShell menu={MENU} pathname={path}>
          {page}
        </AppShell>
      </IoitiProvider>
    )
    const { rerender } = render(shell('/orders', <Broken />))
    expect(screen.getByRole('heading', { level: 1, name: 'Something went wrong' })).toBeInTheDocument()
    expect(screen.getByRole('navigation', { name: 'Main' })).toBeInTheDocument()
    expect(onError).toHaveBeenCalledTimes(1)
    expect(onError.mock.calls[0][1]).toMatchObject({ source: 'boundary' })
    rerender(shell('/customers', <h1>Customers</h1>))
    expect(screen.getByRole('heading', { level: 1, name: 'Customers' })).toBeInTheDocument()
    vi.restoreAllMocks()
  })

  it('reaches a boundary of the application, with errorFallback={false}', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() =>
      render(
        <AppShell menu={MENU} pathname="/orders" errorFallback={false}>
          <Broken />
        </AppShell>,
      ),
    ).toThrow('The page drew nothing')
    vi.restoreAllMocks()
  })
})

describe('the next page on its way', () => {
  it('says the page busy, and draws its bar', () => {
    const { rerender } = render(
      <AppShell menu={MENU} pathname="/orders">
        <h1>Orders</h1>
      </AppShell>,
    )
    expect(screen.getByRole('main')).not.toHaveAttribute('aria-busy')
    rerender(
      <AppShell menu={MENU} pathname="/orders" pending>
        <h1>Orders</h1>
      </AppShell>,
    )
    expect(screen.getByRole('main')).toHaveAttribute('aria-busy', 'true')
    expect(screen.getByRole('banner').querySelector('span[aria-hidden].absolute')).toHaveClass('opacity-100')
  })
})

describe('the shell in French', () => {
  it('says its skip link, its menu, its trail, its drawer and a page that is none in French', async () => {
    const user = userEvent.setup()
    renderShell({ path: '/orders/nothing', locale: 'fr-FR', messages: fr })

    expect(screen.getByRole('link', { name: 'Aller au contenu' })).toBeInTheDocument()
    expect(screen.getByRole('navigation', { name: 'Menu principal' })).toBeInTheDocument()
    const trail = within(screen.getAllByRole('navigation', { name: 'Fil d’Ariane' })[0])
    expect(await trail.findByRole('link', { name: 'Accueil' })).toHaveAttribute('href', '/')
    expect(isCurrent(trail.getByText('Page introuvable'))).toBe(true)
    expect(document.title).toBe('Page introuvable · Test App')
    // The page, EasyUI's 404, in the provider's words.
    expect(screen.getByRole('heading', { level: 1, name: 'Il n’y a pas de page ici.' })).toBeInTheDocument()
    expect(screen.getByText('Erreur 404')).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Un dossier en verre dépoli qui recouvre le nombre 404' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Retour à l’accueil' })).toHaveAttribute('href', '/')
    expect(screen.getByRole('button', { name: 'Page précédente' })).toBeInTheDocument()
    expect(within(screen.getByRole('navigation', { name: 'Liens utiles' })).getByRole('link', { name: /^Orders/ })).toHaveAttribute('href', '/orders')
    expect(screen.getByText('Vous cherchiez peut-être')).toBeInTheDocument()

    expect(screen.getByRole('button', { name: 'Réduire la barre latérale' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Ouvrir la navigation' }))
    const drawer = screen.getByRole('dialog', { name: 'Navigation' })
    expect(within(drawer).getByRole('button', { name: 'Fermer la navigation' })).toBeInTheDocument()
  })

  it('lists the keyboard shortcuts in French, the sidebar\'s among them', async () => {
    const user = userEvent.setup()
    renderShell({ locale: 'fr-FR', messages: fr })
    await user.keyboard('?')
    const dialog = await screen.findByRole('dialog', { name: 'Raccourcis clavier' })
    const navigation = within(dialog).getByRole('heading', { name: 'Navigation' }).parentElement as HTMLElement
    expect(navigation).toHaveTextContent('Réduire ou développer la barre latérale')
    expect(dialog).toHaveTextContent('? affiche à nouveau cette liste.')
  })

  it("takes an application's own words over the language's", async () => {
    renderShell({ messages: { shell: { home: 'Start', skipToPage: 'To the content', breadcrumb: 'You are here' } } })
    const trail = within(screen.getAllByRole('navigation', { name: 'You are here' })[0])
    expect(await trail.findByRole('link', { name: 'Start' })).toHaveAttribute('href', '/')
    expect(screen.getByRole('link', { name: 'To the content' })).toBeInTheDocument()
  })
})
