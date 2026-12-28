import { AppShell, Badge, isPlainClick, KpiGrid, KpiTile, LinkProvider, NotificationBell, PageHeader, Panel, SidebarFooterButton, SpotlightSearch, StateSummary, StatusIsland, useNavigateTo, UserMenu, useToast } from 'ioiti-ui'
import type { Menu, Notification } from 'ioiti-ui'
import { ChartColumn, ChevronRight, CreditCard, LayoutDashboard, LogOut, Package, Receipt, Truck, Users } from 'lucide-react'
import { useCallback, useState } from 'react'
import type { ComponentProps } from 'react'

import { ORDERS, STATUS } from '../../../samples/tables'

const MENU: Menu = {
  sections: [{ id: 'Work', title: false }, { id: 'Reports', foldable: true }, 'Settings'],
  entries: [
    { id: 'home', path: '/', label: 'Dashboard', section: 'Work', icon: <LayoutDashboard /> },
    { id: 'orders', path: '/orders', label: 'Orders', section: 'Work', icon: <Receipt />, badge: 38 },
    { id: 'returns', path: '/orders/returns', label: 'Returns', section: 'Work', parent: 'orders', badge: 2 },
    { id: 'deliveries', path: '/deliveries', label: 'Deliveries', section: 'Work', icon: <Truck />, badge: 'Delayed', badgeTone: 'warning' },
    { id: 'sales', path: '/reports/sales', label: 'Sales', section: 'Reports', icon: <ChartColumn /> },
    { id: 'stock', path: '/reports/stock', label: 'Stock', section: 'Reports', icon: <Package /> },
    { id: 'team', path: '/settings/team', label: 'Team', section: 'Settings', icon: <Users /> },
    { id: 'billing', path: '/settings/billing', label: 'Billing', section: 'Settings', icon: <CreditCard /> },
  ],
}

/** The example's own link: its pages are an address it keeps, not the gallery's. */
function ExampleLink({ href = '', onClick, ...props }: ComponentProps<'a'>) {
  const navigate = useNavigateTo()
  return (
    <a
      {...props}
      href={`#${href}`}
      onClick={(event) => {
        onClick?.(event)
        if (event.defaultPrevented || !isPlainClick(event)) return
        event.preventDefault()
        navigate(href)
      }}
    />
  )
}

const NOTICES: Notification[] = [
  { id: 'paid', message: 'Order 2026-0042 is paid', detail: 'Acme, 1,840.00 €', timestamp: '09:13', read: false, tone: 'success', href: '/orders/2026-0042' },
  { id: 'late', message: 'Order 2026-0040 is late', detail: 'Its carrier has not collected it', timestamp: '08:02', read: false, href: '/orders/2026-0040' },
  { id: 'summary', message: 'The weekly summary is ready', timestamp: 'Monday', read: true, href: '/reports/sales' },
]

/** Its orders, each leading to a page deeper than the menu: the bar then has a step back. Read down, it gives its room up. */
function Orders() {
  return (
    <>
      <KpiGrid columns={2}>
        <KpiTile label="Orders today" value="38" hint="32 yesterday" />
        <KpiTile label="Amount" value="4,210.00 €" hint="Since midnight" />
        <KpiTile label="To send" value="6" hint="Before 17:00" />
        <KpiTile label="Returns" value="2" hint="This week" />
      </KpiGrid>
      <Panel title="The latest" density="compact">
        <ul className="-my-2 divide-y divide-border/40 text-sm">
          {ORDERS.map(({ id, customer, placed, status }) => (
            <li key={id}>
              <ExampleLink href={`/orders/${id}`} className="flex items-center gap-3 py-3">
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">Order {id}</span>
                  <span className="block truncate text-xs text-muted-foreground">{`${customer}, ${placed}`}</span>
                </span>
                <Badge tone={STATUS[status].tone}>{STATUS[status].label}</Badge>
                <ChevronRight aria-hidden className="size-4 text-muted-foreground" />
              </ExampleLink>
            </li>
          ))}
        </ul>
      </Panel>
    </>
  )
}

export default function AppShellOnAPhone() {
  const toast = useToast()
  const [pathname, setPathname] = useState('/orders')
  const navigate = useCallback((to: string | number) => {
    if (typeof to === 'string') setPathname(to)
  }, [])
  const [notices, setNotices] = useState(NOTICES)
  const [searching, setSearching] = useState(false)
  const read = (id?: string) => setNotices((all) => all.map((one) => (id === undefined || one.id === id ? { ...one, read: true } : one)))

  const sales = (
    <StatusIsland label="Sales today" compact={<span className="tabular-nums text-positive">+312.40 €</span>}>
      <p className="text-sm text-muted-foreground">38 orders since midnight, 6 more than yesterday at this hour.</p>
    </StatusIsland>
  )
  const bell = <NotificationBell notifications={notices} onMarkAsRead={read} onMarkAllAsRead={() => read()} />
  const account = <UserMenu name="Lena Morel" detail="Owner" onSignOut={() => toast({ title: 'Signed out' })} />
  const order = /^\/orders\/(\d.*)$/.exec(pathname)?.[1]
  return (
    <LinkProvider component={ExampleLink} navigate={navigate}>
      <AppShell
        menu={MENU}
        pathname={pathname}
        appName="My App"
        appDetail="v1.2.0"
        sidebarFooter={<SidebarFooterButton icon={<LogOut />} label="Sign out" onClick={() => toast({ title: 'Signed out' })} />}
        topBarChips={
          <StateSummary
            items={[
              { id: 'late', tone: 'warning', icon: <Truck />, label: '2 deliveries late', detail: 'Both with the same carrier.', href: '/deliveries' },
              { id: 'payments', tone: 'ok', label: 'Payments', detail: 'The last one went through at 09:13.' },
            ]}
          />
        }
        // A wide window has its top bar.
        topBarEnd={
          <>
            {sales}
            {bell}
            {account}
          </>
        }
        // On a phone: what is looked at all day beside the page's name, the account in the menu, and the search under the thumb.
        phoneBar={{
          end: (
            <>
              {sales}
              {bell}
            </>
          ),
          menuEnd: account,
          onSearch: () => setSearching(true),
        }}
      >
        <PageHeader
          title={order ? `Order ${order}` : (MENU.entries.find((entry) => entry.path === pathname)?.label ?? 'Page not found')}
          description={order ? 'A page deeper than the menu: the bar leads back.' : 'Press the bar, or draw it up.'}
        />
        {pathname === '/orders' && <Orders />}
      </AppShell>
      <SpotlightSearch
        open={searching}
        onOpenChange={setSearching}
        label="Go to a page"
        placeholder="Go to a page…"
        items={MENU.entries.map(({ id, label, section, path, icon }) => ({ id, title: label, category: section, href: path, icon }))}
      />
    </LinkProvider>
  )
}
