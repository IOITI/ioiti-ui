import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { LogOut, RefreshCw, TriangleAlert } from 'lucide-react'
import { useState } from 'react'
import type { ReactNode } from 'react'
import { Link, MemoryRouter, Route, Routes, useLocation, useNavigate } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { expectAccessible } from '../../test/a11y.js'
import { IconButton } from '../components/IconButton.js'
import { IoitiProvider } from '../components/IoitiProvider.js'
import { PageHeader } from '../components/Panel.js'
import { Popover } from '../components/Popover.js'
import { Alert, AlertDescription } from '../components/ui/alert.js'
import { StatusIsland } from '../components/ui/dynamic-island.js'
import { NotificationBell } from '../components/ui/notification-bell.js'
import type { Notification } from '../components/ui/notification-bell.js'
import { fr } from '../locales/fr.js'
import { RouterAppShell } from '../react-router/RouterAppShell.js'
import { RouterRoot } from '../react-router/RouterRoot.js'
import { fakeAnimations } from '../test/animations.js'
import { MENU } from '../test/menu.js'
import { stubPhone } from '../test/phone.js'
import { SidebarFooterButton } from './AppShell.js'
import type { AppShellProps } from './AppShell.js'
import type { Menu } from './navigation.js'
import { StateChip } from './StateChip.js'
import { StateSummary } from './StateSummary.js'

function Address() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  return (
    <>
      <output aria-label="address">{pathname}</output>
      <button type="button" onClick={() => void navigate('/customers')}>
        Elsewhere
      </button>
      <button type="button" onClick={() => void navigate(-1)}>
        Back
      </button>
    </>
  )
}

interface Options extends Pick<AppShellProps, 'phoneBar' | 'topBarChips' | 'topBarEnd' | 'home' | 'collapsedStorageKey' | 'pending'> {
  path?: string
  menu?: Menu
  onSignOut?: () => void
  french?: boolean
}

/** An application on React Router, its shell with the bar unless it says otherwise. */
function renderShell({ path = '/orders', menu = MENU, phoneBar = true, onSignOut, french = false, ...shell }: Options = {}) {
  return render(
    <IoitiProvider appName="Test App" {...(french && { locale: 'fr-FR', messages: fr })}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route element={<RouterRoot />}>
            <Route
              element={
                <RouterAppShell
                  menu={menu}
                  appDetail="v1.2.0"
                  phoneBar={phoneBar}
                  sidebarFooter={onSignOut && <SidebarFooterButton icon={<LogOut />} label="Sign out" onClick={onSignOut} />}
                  {...shell}
                />
              }
            >
              <Route index element={<PageHeader title="Dashboard" />} />
              <Route path="customers" element={<h1>Customers</h1>} />
              <Route
                path="orders"
                element={
                  <>
                    <h1>Orders</h1>
                    <label>
                      Note <input />
                    </label>
                    <Link to="/library/assets/logo">The logo</Link>
                  </>
                }
              />
              <Route path="reports/:id/days/:day" element={<PageHeader title="9 Oct 2026" parents={[{ label: 'October report', href: '/reports/r1' }]} />} />
              <Route path="*" element={<h1>Another page</h1>} />
            </Route>
          </Route>
        </Routes>
        <Address />
      </MemoryRouter>
    </IoitiProvider>,
  )
}

/** The bar's own button, named by the last two steps of where the page is. */
const name = (page: string) => screen.getByRole('button', { name: `Navigation, ${page}` })
const menuOpen = () => screen.findByRole('dialog', { name: 'Navigation' })
const closed = () => waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())

let phone: ReturnType<typeof stubPhone>
beforeEach(() => {
  phone = stubPhone()
})
afterEach(() => {
  vi.unstubAllGlobals()
  localStorage.clear()
})

describe('the shell of a phone', () => {
  it('is the top bar and its drawer until an application asks for one bar', () => {
    renderShell({ phoneBar: false })

    expect(screen.getByRole('button', { name: 'Open navigation' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /^Navigation, / })).not.toBeInTheDocument()
  })

  it('is one bar in place of both, which says where the page is', () => {
    renderShell()

    expect(name('Work, Orders')).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByRole('button', { name: 'Open navigation' })).not.toBeInTheDocument()
    expect(screen.queryByRole('navigation', { name: 'Breadcrumb' })).not.toBeInTheDocument()
    expect(screen.getAllByRole('banner')).toHaveLength(1)
  })

  it('changes nothing in a wide window', () => {
    phone.turn(false)
    // What React numbers as it draws is the one thing that differs between two draws of the same shell.
    const drawn = (shell: ReturnType<typeof renderShell>) => {
      const html = shell.container.innerHTML.replace(/_r_[0-9a-z]+_/g, '_r_')
      shell.unmount()
      return html
    }
    const shell = { topBarChips: <StateChip href="/settings" tone="warning" icon={null} label="Restart needed" hint="Restart it." />, onSignOut: () => {} }

    const today = drawn(renderShell({ ...shell, phoneBar: false }))
    expect(drawn(renderShell(shell))).toBe(today)
    expect(today).toContain('aria-label="Breadcrumb"')
  })

  it('says a step up, and leads there, the focus on where one is then', async () => {
    const user = userEvent.setup()
    renderShell({ path: '/reports/r1/days/9' })
    // Its last two steps in sight: the section above the page's name.
    expect(name('October report, 9 Oct 2026')).toBeInTheDocument()

    await user.click(screen.getByRole('link', { name: 'Back to October report' }))
    expect(screen.getByLabelText('address')).toHaveTextContent('/reports/r1')
    await waitFor(() => expect(screen.getByRole('button', { name: /^Navigation, / })).toHaveFocus())
  })

  it('has no step up on a page of the menu that is under none', () => {
    renderShell({ path: '/' })

    expect(name('Dashboard')).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /^Back to/ })).not.toBeInTheDocument()
  })

  it('says with its menu’s button that a state waits in it, a count not', () => {
    const badged = (badge: string | number, badgeTone?: 'warning'): Menu => ({
      sections: ['Work'],
      entries: [
        { id: 'orders', path: '/orders', label: 'Orders', section: 'Work' },
        { id: 'mail', path: '/mail', label: 'Mail', section: 'Work', badge, badgeTone },
      ],
    })
    const { unmount } = renderShell({ menu: badged(12) })
    expect(name('Work, Orders')).toBeInTheDocument()
    unmount()

    renderShell({ menu: badged('2 late', 'warning') })
    expect(screen.getByRole('button', { name: 'Navigation, with a warning, Work, Orders' })).toBeInTheDocument()
  })

  it('keeps the page, and the rail as it was left, as the phone is turned and back', async () => {
    const user = userEvent.setup()
    phone.turn(false)
    renderShell()
    await user.type(screen.getByRole('textbox', { name: 'Note' }), 'Call them')
    await user.click(screen.getByRole('button', { name: 'Collapse sidebar' }))

    phone.turn(true)
    expect(name('Work, Orders')).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: 'Note' })).toHaveValue('Call them')
    expect(screen.queryByRole('button', { name: 'Expand sidebar' })).not.toBeInTheDocument()

    phone.turn(false)
    expect(screen.getByRole('textbox', { name: 'Note' })).toHaveValue('Call them')
    expect(screen.getByRole('button', { name: 'Expand sidebar' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /^Navigation, / })).not.toBeInTheDocument()
  })
})

describe('its menu', () => {
  it('holds every page of the menu and what is at its foot, on the page shown', async () => {
    const user = userEvent.setup()
    const signOut = vi.fn()
    renderShell({ onSignOut: signOut })

    await user.click(name('Work, Orders'))
    const menu = await menuOpen()
    for (const { label, path } of MENU.entries) expect(within(menu).getByRole('link', { name: label })).toHaveAttribute('href', path)
    expect(within(menu).getByRole('link', { name: 'Orders' })).toHaveAttribute('aria-current', 'page')
    await waitFor(() => expect(within(menu).getByRole('link', { name: 'Orders' })).toHaveFocus())

    await user.click(within(menu).getByRole('button', { name: 'Sign out' }))
    expect(signOut).toHaveBeenCalledOnce()
  })

  it('leads to the first page of the trail too, where it is none of its own', async () => {
    const user = userEvent.setup()
    renderShell({ menu: { ...MENU, entries: MENU.entries.filter(({ path }) => path !== '/') }, home: { label: 'Home', href: '/' } })

    await user.click(name('Work, Orders'))
    expect(within(await menuOpen()).getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/')
  })

  it('keeps the keys while it is open, and gives them back to what opened it', async () => {
    const user = userEvent.setup()
    renderShell()
    await user.click(name('Work, Orders'))
    const menu = await menuOpen()

    for (let key = 0; key < 30; key++) {
      await user.tab({ shift: key % 5 === 4 })
      expect(menu).toContainElement(document.activeElement as HTMLElement)
    }
    await user.keyboard('{Escape}')
    await closed()
    expect(name('Work, Orders')).toHaveFocus()
    expect(name('Work, Orders')).toHaveAttribute('aria-expanded', 'false')
  })

  it('is closed by its button, by a press on the page behind it, and opened and closed by ⌘B', async () => {
    const user = userEvent.setup()
    const { container } = renderShell()
    const opens = [() => user.click(name('Work, Orders')), () => user.keyboard('{Control>}b{/Control}')]
    const closes = [
      () => user.click(screen.getByRole('button', { name: 'Close navigation' })),
      () => user.click(container.querySelector('header > [aria-hidden]')!),
      () => user.keyboard('{Control>}b{/Control}'),
    ]
    for (const [turn, close] of closes.entries()) {
      await opens[turn % 2]!()
      await menuOpen()
      await close()
      await closed()
      expect(name('Work, Orders')).toHaveFocus()
    }
  })

  it('closes on the page it leads to, the focus in the bar', async () => {
    const user = userEvent.setup()
    renderShell()
    await user.click(name('Work, Orders'))
    await user.click(within(await menuOpen()).getByRole('link', { name: 'Customers' }))

    await closed()
    expect(await screen.findByRole('heading', { name: 'Customers' })).toBeInTheDocument()
    expect(name('Work, Customers')).toHaveFocus()
  })

  it('closes as the page changes in any other way', async () => {
    const user = userEvent.setup()
    renderShell()
    await user.click(name('Work, Orders'))
    await menuOpen()
    fireEvent.click(screen.getByText('Elsewhere'))

    await closed()
    expect(name('Work, Customers')).toBeInTheDocument()
  })

  it('leads to the search from the bar’s own row, itself closed first', async () => {
    const user = userEvent.setup()
    const search = vi.fn(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    renderShell({ phoneBar: { onSearch: search } })
    await user.click(name('Work, Orders'))
    await user.click(within(await menuOpen()).getByRole('button', { name: 'Go to a page…' }))

    expect(search).toHaveBeenCalledOnce()
    expect(name('Work, Orders')).toHaveFocus()
  })

  it('takes the hint of a control of the bar away with it', async () => {
    const user = userEvent.setup()
    renderShell({ phoneBar: { end: <IconButton label="Ask again" hint="Reads the orders again" icon={<RefreshCw />} /> } })
    await user.hover(screen.getByRole('button', { name: 'Ask again' }))
    expect(await screen.findByRole('tooltip', { hidden: true })).toHaveTextContent('Reads the orders again')

    await user.keyboard('{Control>}b{/Control}')
    await menuOpen()
    await waitFor(() => expect(screen.queryByRole('tooltip', { hidden: true })).not.toBeInTheDocument())
  })

  it('leaves the page’s words alone while a hand has it', () => {
    renderShell()
    const mouse = { pointerId: 1, pointerType: 'mouse', isPrimary: true, button: 0 }
    // What Safari does under a quick hand, unless it is told not to (leave-words.ts).
    const selects = () => document.body.dispatchEvent(new Event('selectstart', { bubbles: true, cancelable: true }))
    fireEvent.pointerDown(name('Work, Orders'), mouse)
    expect(selects()).toBe(false)
    fireEvent.pointerUp(name('Work, Orders'), mouse)
    expect(selects()).toBe(true)
  })

  it('has the end of the top bar at its head, or what the application puts there', async () => {
    const user = userEvent.setup()
    const { unmount } = renderShell()
    await user.click(name('Work, Orders'))
    // The theme button, as the top bar has by default.
    expect(within(await menuOpen()).getByRole('button', { name: /^Theme:/ })).toBeInTheDocument()
    unmount()

    const { unmount: second } = renderShell({ topBarEnd: <button type="button">Account</button> })
    await user.click(name('Work, Orders'))
    expect(within(await menuOpen()).getByRole('button', { name: 'Account' })).toBeInTheDocument()
    second()

    renderShell({ topBarEnd: <button type="button">Account</button>, phoneBar: { menuEnd: <button type="button">Look</button> } })
    await user.click(name('Work, Orders'))
    expect(within(await menuOpen()).getByRole('button', { name: 'Look' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Account' })).not.toBeInTheDocument()
  })
})

const NOTICES: Notification[] = [
  { id: '1', message: 'Order 1067 paid', timestamp: 'Now', read: false, href: '/customers' },
  { id: '2', message: 'A payment was refused', timestamp: 'Today', read: false },
  { id: '3', message: 'Weekly summary sent', timestamp: 'Monday', read: true },
]

function Bell() {
  const [notices, setNotices] = useState(NOTICES)
  return (
    <NotificationBell
      notifications={notices}
      onMarkAsRead={(id) => setNotices((all) => all.map((one) => (one.id === id ? { ...one, read: true } : one)))}
      onMarkAllAsRead={() => setNotices((all) => all.map((one) => ({ ...one, read: true })))}
    />
  )
}

const STATES = (
  <StateSummary
    items={[
      { id: 'stock', tone: 'warning', icon: <TriangleAlert />, label: '4 products low', detail: 'Two sell out before Monday.', href: '/customers' },
      { id: 'bank', tone: 'ok', label: 'Payments' },
    ]}
    footer="Read a minute ago"
  />
)

const LIVE = (
  <StatusIsland label="Sales" compact={<span>+€312.40</span>}>
    <p>38 orders since midnight</p>
  </StatusIsland>
)

describe('what opens from the bar', () => {
  it('opens in it, its name and its close button in the bar’s own row', async () => {
    const user = userEvent.setup()
    renderShell({
      topBarChips: STATES,
      phoneBar: {
        end: (
          <>
            {LIVE}
            <Bell />
            <Popover trigger={<button type="button">Filters</button>} label="Filters">
              <label>
                Paid <input type="checkbox" />
              </label>
            </Popover>
          </>
        ),
      },
    })
    const bar = screen.getByRole('banner')
    const panels: { opener: RegExp; panel: string; holds: string; closes: string }[] = [
      { opener: /^State: /, panel: 'State', holds: 'Read a minute ago', closes: 'Close' },
      { opener: /^Sales: /, panel: 'Sales', holds: '38 orders since midnight', closes: 'Close sales' },
      { opener: /unread notifications$/, panel: 'Notifications', holds: 'Weekly summary sent', closes: 'Close notifications' },
      { opener: /^Filters$/, panel: 'Filters', holds: 'Paid', closes: 'Close' },
    ]
    for (const { opener, panel, holds, closes } of panels) {
      const button = within(bar).getByRole('button', { name: opener })
      expect(button).toHaveAttribute('aria-haspopup', 'dialog')
      await user.click(button)
      const dialog = await within(bar).findByRole('dialog', { name: panel })
      expect(dialog).toHaveAttribute('aria-modal', 'true')
      expect(within(dialog).getByText(holds)).toBeInTheDocument()
      await waitFor(() => expect(dialog).toContainElement(document.activeElement as HTMLElement))
      // Nothing of it floats over the page beside.
      expect(screen.getAllByText(holds)).toHaveLength(1)

      await user.click(within(dialog).getByRole('button', { name: closes }))
      await closed()
      expect(button).toHaveFocus()
      await waitFor(() => expect(screen.queryByText(holds)).not.toBeInTheDocument())
    }
  })

  it('takes the place of what was open, which hears that it closed', async () => {
    const user = userEvent.setup()
    const told = vi.fn()
    function Two() {
      const [open, setOpen] = useState(false)
      return (
        <>
          <Popover
            open={open}
            onOpenChange={(next) => {
              told(next)
              setOpen(next)
            }}
            trigger={<button type="button">First</button>}
            label="First"
          >
            The first one
          </Popover>
          <button type="button" onClick={() => setOpen(true)}>
            From the page
          </button>
        </>
      )
    }
    renderShell({ phoneBar: { end: <Two /> } })
    await user.click(name('Work, Orders'))
    await menuOpen()
    // Opened by something else while the menu is: one thing at the foot of a phone.
    fireEvent.click(screen.getByText('From the page'))
    expect(await screen.findByRole('dialog', { name: 'First' })).toHaveTextContent('The first one')
    expect(screen.getAllByRole('dialog')).toHaveLength(1)

    await user.keyboard('{Control>}b{/Control}')
    await menuOpen()
    expect(told).toHaveBeenLastCalledWith(false)
    await waitFor(() => expect(screen.queryByText('The first one')).not.toBeInTheDocument())

    await user.keyboard('{Escape}')
    await closed()
  })

  it('follows a state to its page, and closes', async () => {
    const user = userEvent.setup()
    renderShell({ topBarChips: STATES })
    await user.click(screen.getByRole('button', { name: /^State: / }))
    await user.click(within(await screen.findByRole('dialog', { name: 'State' })).getByRole('link', { name: /4 products low/ }))

    await closed()
    expect(screen.getByLabelText('address')).toHaveTextContent('/customers')
  })

  it('keeps the focus in the bell’s list as each notification is read, then all', async () => {
    const user = userEvent.setup()
    renderShell({ phoneBar: { end: <Bell /> } })
    await user.click(screen.getByRole('button', { name: '2 unread notifications' }))
    const panel = await screen.findByRole('dialog', { name: 'Notifications' })
    expect(panel).toHaveTextContent('2 new')

    await user.click(within(panel).getAllByRole('button', { name: 'Mark notification as read' })[0]!)
    expect(panel).toHaveTextContent('1 new')
    await waitFor(() => expect(panel).toContainElement(document.activeElement as HTMLElement))

    await user.click(within(panel).getByRole('button', { name: 'Read all' }))
    expect(within(panel).queryByRole('button', { name: 'Read all' })).not.toBeInTheDocument()
    await waitFor(() => expect(panel).toContainElement(document.activeElement as HTMLElement))
    expect(panel).not.toHaveTextContent('new')
  })

  it('has a panel of a panel beside its own button, as any dialog', async () => {
    const user = userEvent.setup()
    renderShell({
      phoneBar: {
        end: (
          <Popover trigger={<button type="button">Outer</button>} label="Outer">
            <Popover trigger={<button type="button">Inner</button>} label="Inner">
              Inside
            </Popover>
          </Popover>
        ),
      },
    })
    await user.click(screen.getByRole('button', { name: 'Outer' }))
    await user.click(within(await screen.findByRole('dialog', { name: 'Outer' })).getByRole('button', { name: 'Inner' }))

    const inner = await screen.findByRole('dialog', { name: 'Inner' })
    expect(screen.getByRole('banner')).not.toContainElement(inner)
    expect(screen.getByRole('dialog', { name: 'Outer' })).toBeInTheDocument()
  })

  it('shows a state alone as its icon, a link named by its words', () => {
    renderShell({ topBarChips: <StateChip href="/settings" tone="danger" icon={<TriangleAlert aria-hidden />} label="Restart needed" hint="Restart it." /> })

    expect(within(screen.getByRole('banner')).getByRole('link', { name: 'Restart needed' })).toHaveAttribute('href', '/settings')
  })
})

describe('a message in what the bar holds', () => {
  const asked = fakeAnimations()
  const moved = () => asked.filter(({ box }) => box.textContent === 'Not saved')

  function Filters() {
    const [refused, setRefused] = useState(true)
    return (
      <>
        {refused && (
          <Alert tone="danger">
            <AlertDescription>Not saved</AlertDescription>
          </Alert>
        )}
        <button type="button" onClick={() => setRefused(!refused)}>
          Save
        </button>
      </>
    )
  }

  it('is simply there with it, and has room made for it where it comes later', async () => {
    const user = userEvent.setup()
    renderShell({ phoneBar: { end: <Popover trigger={<button type="button">Filters</button>} label="Filters"><Filters /></Popover> } })
    await user.click(screen.getByRole('button', { name: 'Filters' }))
    const panel = await screen.findByRole('dialog', { name: 'Filters' })
    expect(within(panel).getByRole('alert')).toHaveTextContent('Not saved')
    expect(moved()).toEqual([])

    await user.click(within(panel).getByRole('button', { name: 'Save' }))
    await waitFor(() => expect(panel).not.toHaveTextContent('Not saved'))
    const folded = moved().length
    await user.click(within(panel).getByRole('button', { name: 'Save' }))
    expect(within(panel).getByRole('alert')).toHaveTextContent('Not saved')
    expect(moved().length).toBeGreaterThan(folded)
    expect(moved().at(-1)!.frames[0]).toMatchObject({ opacity: 0 })
  })
})

describe('a page that is read', () => {
  /** jsdom lays nothing out: the page is told how long it is, then scrolled as a finger does, a step after another. */
  function read(to: number) {
    const page = document.documentElement
    Object.defineProperties(page, { scrollHeight: { value: 3000, configurable: true }, clientHeight: { value: 800, configurable: true } })
    const from = page.scrollTop
    for (let step = 1; step <= 10; step++) {
      page.scrollTop = from + ((to - from) * step) / 10
      fireEvent.scroll(document)
    }
  }
  afterEach(() => {
    Reflect.deleteProperty(document.documentElement, 'scrollHeight')
    Reflect.deleteProperty(document.documentElement, 'clientHeight')
    document.documentElement.scrollTop = 0
  })
  const small = () => document.querySelector('header [data-small]') !== null

  it('gets the bar’s room once it is scrolled down, and gives it back at the first move up, at its ends, on another page', async () => {
    renderShell()
    expect(small()).toBe(false)
    read(20)
    expect(small()).toBe(false)
    read(600)
    expect(small()).toBe(true)
    read(592)
    expect(small()).toBe(true)
    read(580)
    expect(small()).toBe(false)
    read(900)
    expect(small()).toBe(true)
    read(2200)
    expect(small()).toBe(false)

    read(1200)
    read(1600)
    expect(small()).toBe(true)
    fireEvent.click(screen.getByText('Elsewhere'))
    await waitFor(() => expect(name('Work, Customers')).toBeInTheDocument())
    expect(small()).toBe(false)
    // Scrolled as it comes by what brings a page back to where it was left: nobody reads it yet.
    read(900)
    expect(small()).toBe(false)
    await act(() => new Promise((done) => setTimeout(done, 550)))
    read(1300)
    expect(small()).toBe(true)
  })

  it('has the bar whole on the page come back to, however far down it was left', async () => {
    renderShell()
    read(600)
    expect(small()).toBe(true)
    fireEvent.click(screen.getByText('Elsewhere'))
    await waitFor(() => expect(name('Work, Customers')).toBeInTheDocument())
    fireEvent.click(screen.getByText('Back'))
    await waitFor(() => expect(name('Work, Orders')).toBeInTheDocument())
    expect(small()).toBe(false)
  })

  it('keeps the bar whole while it is open', async () => {
    const user = userEvent.setup()
    renderShell()
    read(600)
    await user.click(name('Work, Orders'))
    await menuOpen()
    expect(small()).toBe(false)
  })
})

describe('the words of the bar', () => {
  it('are the provider’s language’s', async () => {
    const user = userEvent.setup()
    renderShell({ path: '/reports/r1/days/9', french: true, topBarChips: STATES, phoneBar: { end: <Bell />, onSearch: () => {} } })
    expect(screen.getByRole('link', { name: 'Retour à October report' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /9 Oct 2026$/ }))
    const menu = await screen.findByRole('dialog', { name: fr.shell.navigation })
    expect(within(menu).getByRole('button', { name: 'Aller à une page…' })).toBeInTheDocument()
    await user.click(within(menu).getByRole('button', { name: fr.shell.closeNavigation }))
    await closed()

    await user.click(screen.getByRole('button', { name: /notifications non lues$/ }))
    const bell = await screen.findByRole('dialog', { name: fr.notification.notifications })
    expect(within(bell).getByRole('button', { name: fr.notification.readAll })).toBeInTheDocument()
  })
})

describe('what axe finds in the bar', () => {
  const open: [string, RegExp | null][] = [
    ['closed', null],
    ['its menu', /^Navigation, /],
    ['the states', /^State: /],
    ['the bell', /unread notifications$/],
    ['a live figure', /^Sales: /],
  ]
  it.each(open)('nothing: %s', async (_, opener) => {
    const user = userEvent.setup()
    const end: ReactNode = (
      <>
        {LIVE}
        <Bell />
      </>
    )
    renderShell({ path: '/reports/r1/days/9', topBarChips: STATES, phoneBar: { end, onSearch: () => {} }, onSignOut: () => {} })
    if (opener) {
      await user.click(screen.getByRole('button', { name: opener }))
      await screen.findByRole('dialog')
      // Fully open: what it holds is drawn as it grows.
      await act(() => new Promise((done) => setTimeout(done, 700)))
    }
    await expectAccessible()
  })
})
