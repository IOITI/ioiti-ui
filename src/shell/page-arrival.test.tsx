import { act, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useMemo, useState, useSyncExternalStore } from 'react'
import { Link, MemoryRouter, Route, Routes, useNavigate } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { expectAccessible } from '../../test/a11y.js'
import { DataTable } from '../components/ui/advanced-data-table.js'
import { IoitiProvider } from '../components/IoitiProvider.js'
import { PageHeader } from '../components/Panel.js'
import { TextLink } from '../components/TextLink.js'
import { RouterAppShell } from '../react-router/RouterAppShell.js'
import { RouterRoot } from '../react-router/RouterRoot.js'
import { MENU } from '../test/menu.js'

/** A server's answers, given when a test says so. */
function answers() {
  let given = new Set<string>()
  const heard = new Set<() => void>()
  return {
    give: (what: string) =>
      act(() => {
        given = new Set([...given, what])
        for (const each of heard) each()
      }),
    has: (what: string) => given.has(what),
    listen: (listener: () => void) => {
      heard.add(listener)
      return () => heard.delete(listener)
    },
  }
}
let server: ReturnType<typeof answers>
const useAnswer = (what: string) => useSyncExternalStore(server.listen, () => server.has(what))

const ORDERS = ['2026-0164', '2026-0163', '2026-0162']

function OrdersPage() {
  const there = useAnswer('orders')
  return (
    <>
      <PageHeader title="Orders" />
      {there && (
        <table>
          <tbody>
            {ORDERS.map((id) => (
              <tr key={id}>
                <td>
                  <TextLink variant="hover" href={`/orders/${id}`}>
                    {id}
                  </TextLink>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <Link to="/orders/2026-0162">The oldest</Link>
      <h2 id="totals">What they add up to</h2>
    </>
  )
}

/** The same orders as a phone shows them. */
function CardsPage() {
  return (
    <>
      <PageHeader title="Customers" />
      <DataTable
        defaultViewMode="cards"
        data={ORDERS.map((id) => ({ id }))}
        columns={[
          {
            id: 'id',
            header: 'Order',
            accessorKey: 'id',
            cell: ({ row: { id } }) => (
              <TextLink variant="hover" href={`/orders/${id}`}>
                {id}
              </TextLink>
            ),
          },
        ]}
      />
    </>
  )
}

/** A record named once its server has answered. */
function OrderPage({ id }: { id: string }) {
  const there = useAnswer(id)
  return <PageHeader title={there ? `Order ${id}` : undefined} />
}

function Browser() {
  const navigate = useNavigate()
  return (
    <>
      <button onClick={() => void navigate(-1)}>Back</button>
      <button onClick={() => void navigate(1)}>Forward</button>
      <button onClick={() => void navigate('/orders#totals')}>To the totals</button>
    </>
  )
}

/** The shell of an application whose menu is made again at each answer: its badges. */
function Shop() {
  const [late, setLate] = useState(0)
  const menu = useMemo(() => ({ ...MENU, entries: MENU.entries.map((entry) => (entry.id === 'orders' ? { ...entry, badge: late } : entry)) }), [late])
  return <RouterAppShell menu={menu} topBarEnd={<button onClick={() => setLate(late + 1)}>One more is late</button>} />
}

function renderApp(path = '/orders') {
  return render(
    <IoitiProvider appName="Shop">
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route element={<RouterRoot />}>
            <Route element={<Shop />}>
              <Route index element={<PageHeader title="Dashboard" />} />
              <Route path="orders" element={<OrdersPage />} />
              <Route path="customers" element={<CardsPage />} />
              {ORDERS.map((id) => (
                <Route key={id} path={`orders/${id}`} element={<OrderPage id={id} />} />
              ))}
            </Route>
          </Route>
        </Routes>
        <Browser />
      </MemoryRouter>
    </IoitiProvider>,
  )
}

const main = () => screen.getByRole('main')
const title = () => within(main()).getByRole('heading', { level: 1 })
const press = (name: string) => fireEvent.click(screen.getByRole('button', { name }))
const row = (id: string) => screen.getByRole('link', { name: id }).closest('tr')!

/** jsdom lays nothing out: the page's frame shows 600 px of a page as tall as a test says. */
let tall = 2000

beforeEach(() => {
  server = answers()
  tall = 2000
  vi.spyOn(Element.prototype, 'clientHeight', 'get').mockImplementation(function (this: Element) {
    return this.tagName === 'MAIN' ? 600 : 0
  })
  vi.spyOn(Element.prototype, 'scrollHeight', 'get').mockImplementation(function (this: Element) {
    return this.tagName === 'MAIN' ? tall : 0
  })
})
afterEach(() => {
  vi.restoreAllMocks()
  vi.useRealTimers()
})

describe('a page that does not know its name yet', () => {
  it('is named by the row that led to it: its title, its trail, its tab', async () => {
    const user = userEvent.setup()
    renderApp()
    server.give('orders')
    await user.click(screen.getByRole('link', { name: '2026-0163' }))

    expect(title()).toHaveTextContent(/^2026-0163$/)
    // Whole, and as a phone shows it: no stylesheet hides either here.
    for (const trail of screen.getAllByRole('navigation', { name: 'Breadcrumb' })) expect(within(trail).getByText('2026-0163')).toBeInTheDocument()
    expect(document.title).toBe('2026-0163 · Shop')

    // Its own name, once it is there.
    server.give('2026-0163')
    expect(title()).toHaveTextContent(/^Order 2026-0163$/)
    expect(document.title).toBe('Order 2026-0163 · Shop')
  })

  it('says it is loading where nothing named it: an address opened, a link whose words are not its name', async () => {
    const user = userEvent.setup()
    const { container, unmount } = renderApp('/orders/2026-0164')
    expect(title()).toHaveTextContent(/^Loading…$/)
    expect(document.title).toBe('Shop')
    await expectAccessible(container)
    unmount()

    renderApp()
    await user.click(screen.getByRole('link', { name: 'The oldest' }))
    expect(title()).toHaveTextContent(/^Loading…$/)
  })
})

describe('a page come back to', () => {
  /** Reads down the orders, and opens the second. */
  async function openAnOrder(user: ReturnType<typeof userEvent.setup>) {
    renderApp()
    server.give('orders')
    main().scrollTop = 740
    fireEvent.scroll(main())
    await user.click(screen.getByRole('link', { name: '2026-0163' }))
    expect(main().scrollTop).toBe(0)
  }

  it('is where it was scrolled, the row one opened marked, its link in focus', async () => {
    const user = userEvent.setup()
    await openAnOrder(user)
    press('Back')

    expect(title()).toHaveTextContent('Orders')
    expect(main().scrollTop).toBe(740)
    expect(row('2026-0163')).toHaveAttribute('data-landed')
    expect(document.querySelectorAll('[data-landed]')).toHaveLength(1)
    expect(screen.getByRole('link', { name: '2026-0163' })).toHaveFocus()

    // Forward to the order, and Back once more: the same row.
    press('Forward')
    expect(title()).toHaveTextContent('2026-0163')
    press('Back')
    expect(row('2026-0163')).toHaveAttribute('data-landed')
  })

  it('marks the whole card of a row a phone shows as one', async () => {
    const user = userEvent.setup()
    renderApp('/customers')
    await user.click(screen.getByRole('link', { name: '2026-0163' }))
    press('Back')

    // Not the link: its card cuts what is drawn around it.
    const link = screen.getByRole('link', { name: '2026-0163' })
    const [card, ...more] = document.querySelectorAll('[data-landed]')
    expect(more).toEqual([])
    expect(card).not.toBe(link)
    expect(card).toContainElement(link)
    expect(within(card as HTMLElement).getAllByRole('link')).toEqual([link])
    expect(link).toHaveFocus()
  })

  it('leaves the focus where the reader has it', async () => {
    const user = userEvent.setup()
    await openAnOrder(user)
    const back = screen.getByRole('button', { name: 'Back' })
    back.focus()
    fireEvent.click(back)
    expect(row('2026-0163')).toHaveAttribute('data-landed')
    expect(back).toHaveFocus()
  })

  it('waits for its rows, until the reader takes over', async () => {
    const user = userEvent.setup()
    await openAnOrder(user)
    server = answers()
    press('Back')
    expect(screen.queryByRole('table')).toBeNull()
    server.give('orders')
    await vi.waitFor(() => expect(row('2026-0163')).toHaveAttribute('data-landed'))
    expect(main().scrollTop).toBe(740)

    await user.click(screen.getByRole('link', { name: '2026-0162' }))
    server = answers()
    press('Back')
    // Scrolled meanwhile: the page is the reader's from then on.
    main().scrollTop = 100
    fireEvent.wheel(main())
    server.give('orders')
    await act(() => new Promise((resolve) => setTimeout(resolve, 0)))
    expect(row('2026-0162')).not.toHaveAttribute('data-landed')
    expect(main().scrollTop).toBe(100)
  })

  it('goes on waiting for its rows as the menu changes under it', async () => {
    const user = userEvent.setup()
    await openAnOrder(user)
    server = answers()
    press('Back')
    press('One more is late')
    server.give('orders')
    await vi.waitFor(() => expect(row('2026-0163')).toHaveAttribute('data-landed'))
    expect(main().scrollTop).toBe(740)

    // Nor is its row left unmarked at once by the next change.
    press('One more is late')
    expect(row('2026-0163')).toHaveAttribute('data-landed')
  })

  it('has no row to mark once it was left by the menu', async () => {
    const user = userEvent.setup()
    await openAnOrder(user)
    press('Back')
    row('2026-0163').removeAttribute('data-landed')
    await user.click(within(screen.getByRole('navigation', { name: 'Main' })).getByRole('link', { name: 'Dashboard' }))
    expect(title()).toHaveTextContent('Dashboard')

    press('Back')
    expect(title()).toHaveTextContent('Orders')
    expect(main().scrollTop).toBe(740)
    expect(document.querySelector('[data-landed]')).toBeNull()

    // Nothing more is waited for: what the page draws from then on leaves it where it is.
    main().scrollTop = 120
    main().firstElementChild!.append(document.createElement('p'))
    await act(() => new Promise((resolve) => setTimeout(resolve, 0)))
    expect(main().scrollTop).toBe(120)
  })

  const part = () => screen.getByRole('heading', { name: 'What they add up to' })

  it('is not at the part its address names', async () => {
    const user = userEvent.setup()
    renderApp('/')
    press('To the totals')
    server.give('orders')
    expect(part()).toHaveAttribute('data-landed')

    main().scrollTop = 300
    fireEvent.scroll(main())
    await user.click(screen.getByRole('link', { name: '2026-0164' }))
    press('Back')
    expect(main().scrollTop).toBe(300)
    expect(row('2026-0164')).toHaveAttribute('data-landed')
    expect(part()).not.toHaveAttribute('data-landed')
  })

  it('goes on leading to its parts', async () => {
    const user = userEvent.setup()
    await openAnOrder(user)
    press('Back')
    press('To the totals')
    expect(part()).toHaveAttribute('data-landed')
  })
})
