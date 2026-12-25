import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it } from 'vitest'

import { expectAccessible } from '../../test/a11y.js'
import { TabPanel } from './TabPanel.js'
import { Tabs } from './ui/animated-tabs.js'
import type { TabItem } from './ui/animated-tabs.js'

const VIEWS: TabItem[] = [
  { id: 'summary', label: 'Summary' },
  { id: 'lines', label: 'Lines' },
  { id: 'history', label: 'History' },
]

function Order({ tabs = VIEWS }: { tabs?: TabItem[] }) {
  const [view, setView] = useState('lines')
  return (
    <>
      <Tabs label="Views of the order" renderContent={false} tabs={tabs} value={view} onChange={setView} />
      <TabPanel tabs={tabs} value={view} className="gap-2">
        <p>The {view} of the order</p>
        <button type="button">Edit</button>
      </TabPanel>
    </>
  )
}

describe('the view of a tab, drawn by the page', () => {
  it('is the panel of its tab, named by it, a stop of the keyboard', async () => {
    const { container } = render(<Order />)
    const panel = screen.getByRole('tabpanel', { name: 'Lines' })
    expect(panel).toHaveAttribute('tabindex', '0')
    expect(panel).toHaveTextContent('The lines of the order')
    // A page's column, given the page's own classes.
    expect(screen.getByText('The lines of the order').parentElement).toHaveClass('flex-col', 'gap-2')
    await expectAccessible(container)
  })

  it('has the next view in the page at once, the one before out of reach until it is gone', async () => {
    const user = userEvent.setup()
    const { container } = render(<Order />)
    await user.click(screen.getByRole('tab', { name: 'History' }))
    expect(screen.getByRole('tabpanel', { name: 'History' })).toBeInTheDocument()
    expect(screen.getByText('The history of the order').closest('[inert]')).toBeNull()
    const before = screen.getByText('The lines of the order').closest('[inert]')
    expect(before).toHaveAttribute('aria-hidden', 'true')
    expect(screen.getAllByRole('button', { name: 'Edit' })).toHaveLength(1)
    await expectAccessible(container)
    await waitFor(() => expect(screen.queryByText('The lines of the order')).toBeNull())
  })

  it('is no panel under tabs that are links, which lead to pages', () => {
    render(<Order tabs={VIEWS.map((view) => ({ ...view, href: `?view=${view.id}` }))} />)
    expect(screen.getByText('The lines of the order')).toBeInTheDocument()
    expect(screen.queryByRole('tabpanel')).toBeNull()
  })
})
