import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { IoitiProvider } from './IoitiProvider.js'
import { PageHeader, Panel, PanelInset } from './Panel.js'

describe('the header of a page', () => {
  it('names the page in its heading and in the tab, and leaves the trail to the top bar', () => {
    render(
      <IoitiProvider appName="My App">
        <PageHeader title="Invoice 2026-0042" parents={[{ label: 'Somewhere', href: '/somewhere' }]} />
      </IoitiProvider>,
    )

    expect(screen.getByRole('heading', { level: 1, name: 'Invoice 2026-0042' })).toBeInTheDocument()
    expect(document.title).toBe('Invoice 2026-0042 · My App')
    // Outside the shell, its name goes nowhere, and nothing fails.
    expect(screen.queryByRole('navigation', { name: 'Breadcrumb' })).not.toBeInTheDocument()
  })

  it('names the application once in the tab of a page named as the application', () => {
    render(
      <IoitiProvider appName="My App">
        <PageHeader title="My App" />
      </IoitiProvider>,
    )

    expect(document.title).toBe('My App')
  })

  it('names the tab after the page it is given for, its heading keeping the title', () => {
    render(
      <IoitiProvider appName="My App">
        <PageHeader title="Acme (1024)" name="Exceptions" parents={[{ label: 'Acme (1024)', href: '/customers/1024' }]} />
      </IoitiProvider>,
    )

    expect(screen.getByRole('heading', { level: 1, name: 'Acme (1024)' })).toBeInTheDocument()
    expect(document.title).toBe('Exceptions · My App')
  })

  it('names the tab after the page alone when the application gave no name', () => {
    render(<PageHeader title="Settings" />)

    expect(document.title).toBe('Settings')
  })
})

describe('a panel', () => {
  it('is a section named by its title, its body close under it when compact', () => {
    render(
      <Panel title="Latest" density="compact">
        <p>first row</p>
      </Panel>,
    )

    expect(screen.getByRole('heading', { level: 2, name: 'Latest' })).toBeInTheDocument()
    expect(screen.getByText('first row').parentElement).toHaveClass('p-5', 'pt-2')
  })

  it('has its title and its description at a Section’s size in a sheet, its frame setting it apart without a bar', () => {
    render(
      <Panel title="Latest orders" description="The five sent last." action={<a href="#all">View all</a>}>
        <p>…</p>
      </Panel>,
    )

    const title = screen.getByRole('heading', { level: 2, name: 'Latest orders' })
    expect(title).toHaveClass('text-lg', 'font-semibold')
    expect(screen.getByText('The five sent last.')).toHaveClass('text-sm')
    // The action on the title's line.
    expect(screen.getByRole('link', { name: 'View all' }).parentElement).toHaveClass('min-h-7')
    expect(title.parentElement).not.toHaveClass('before:w-0.75')
  })

  it('takes a bar beside its title, in ink or in the accent’s colour; none without a title', () => {
    render(
      <>
        <Panel title="Latest orders" bar>
          <p>…</p>
        </Panel>
        <Panel bar action={<a href="#all">View all</a>}>
          <p>…</p>
        </Panel>
      </>,
    )

    expect(screen.getByRole('heading', { name: 'Latest orders' }).parentElement).toHaveClass('before:w-0.75', 'before:bg-foreground', 'accent:before:bg-brand')
    expect(screen.getByRole('link', { name: 'View all' }).closest('header')?.innerHTML).not.toContain('before:')
  })
})

describe('a box in a panel', () => {
  it('is a shade off the panel, a faint tint of it under glass, with a lit edge on the panel', () => {
    render(
      <Panel title="Latest">
        <PanelInset>detail</PanelInset>
      </Panel>,
    )
    expect(screen.getByText('detail')).toHaveClass('rounded-xl', 'bg-surface-raised/60', 'glass:bg-[var(--glass-raised)]')
    expect(screen.getByRole('heading', { name: 'Latest' }).closest('section')).toHaveClass('glass-card', 'glass-edge')
  })
})
