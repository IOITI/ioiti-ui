import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { expectAccessible } from '../../test/a11y.js'
import { Panel } from './Panel.js'
import { Section } from './Section.js'
import { Sheet, SheetBody, SheetContent, SheetHeader, SheetTitle } from './ui/flysheet.js'
import { Dialog } from './ui/settle-modal.js'

/** An upgrade's sheet, as an application has it: a title, then its parts, one of them in two. */
function Upgrade() {
  return (
    <Sheet defaultOpen>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Upgrade 9.4.0 → 9.5.0</SheetTitle>
        </SheetHeader>
        <SheetBody>
          <Section title="What changed" description="1 change in 1 version." action={<button type="button">All the changes</button>}>
            <Section title="9.5.0">
              <p>Lowercase process names.</p>
              <Section title="On Windows">
                <p>Their extension too.</p>
              </Section>
            </Section>
          </Section>
          <Section title="What it reaches">
            <p>5 rules.</p>
          </Section>
        </SheetBody>
      </SheetContent>
    </Sheet>
  )
}

/** What draws the bar beside a title and its description: the box they are in. */
const BAR = 'before:w-0.75'

describe('a section', () => {
  it('is a part under its title, an h3 in a sheet, larger than the text, a bar beside it', async () => {
    render(<Upgrade />)

    const title = await screen.findByRole('heading', { level: 3, name: 'What changed' })
    expect(title).toHaveClass('text-lg', 'font-semibold', 'text-foreground')
    const description = screen.getByText('1 change in 1 version.')
    expect(description).toHaveClass('text-sm', 'text-muted-foreground')
    // The bar is as tall as both: ink, the accent's colour with one.
    expect(title.parentElement).toContainElement(description)
    expect(title.parentElement).toHaveClass(BAR, 'before:bg-foreground', 'accent:before:bg-brand')
    // Its action at the end of its title's line, in its header.
    expect(screen.getByRole('button', { name: 'All the changes' }).closest('header')).toContainElement(title)
    // A section is no landmark: a sheet's parts are not regions to jump to.
    expect(screen.queryByRole('region', { name: 'What changed' })).not.toBeInTheDocument()
  })

  it('makes a part of a part one level deeper and a step smaller, without a bar', async () => {
    render(<Upgrade />)

    const part = await screen.findByRole('heading', { level: 4, name: '9.5.0' })
    expect(part).toHaveClass('text-base', 'font-semibold')
    expect(part.parentElement).not.toHaveClass(BAR)
    // Deeper still, the size of the text.
    const deeper = screen.getByRole('heading', { level: 5, name: 'On Windows' })
    expect(deeper).toHaveClass('text-sm', 'font-semibold')
    expect(deeper.parentElement).not.toHaveClass(BAR)
  })

  it('draws a line above a section that follows another, none above the first', async () => {
    render(<Upgrade />)

    const first = (await screen.findByRole('heading', { name: 'What changed' })).closest('section')
    const second = screen.getByRole('heading', { name: 'What it reaches' }).closest('section')
    // The line is the second's, through the sibling variant: the first section has the class too, and nothing before it.
    expect(first).toHaveAttribute('data-slot', 'section')
    expect(second).toHaveClass('[[data-slot=section]+&]:border-t')
    expect(second?.previousElementSibling).toBe(first)
    expect(first?.previousElementSibling).toBeNull()
  })

  it('is an h3 in a dialog, as large as in a sheet, a step smaller on a phone: never larger than the dialog’s title', () => {
    render(
      <Dialog defaultOpen title="Archive the list">
        <Section title="What goes with it">
          <p>3 rules.</p>
        </Section>
      </Dialog>,
    )

    expect(screen.getByRole('heading', { level: 2, name: 'Archive the list' })).toHaveClass('text-lg', 'sm:text-xl')
    const part = screen.getByRole('heading', { level: 3, name: 'What goes with it' })
    expect(part).toHaveClass('text-base', 'sm:text-lg')
    expect(part.parentElement).toHaveClass(BAR)
  })

  it('is an h3 in a panel with a title, a step smaller than it; an h2 in one without', () => {
    render(
      <>
        <Panel title="Latest orders">
          <Section title="This week" description="12 orders.">
            <Section title="On Monday" description="2 of them." />
          </Section>
        </Panel>
        <Panel>
          <Section title="Untitled panel’s part">
            <p>…</p>
          </Section>
        </Panel>
      </>,
    )

    const part = screen.getByRole('heading', { level: 3, name: 'This week' })
    expect(part).toHaveClass('text-base', 'font-semibold')
    expect(part.parentElement).not.toHaveClass(BAR)
    expect(screen.getByText('12 orders.')).toHaveClass('text-sm')
    expect(screen.getByRole('heading', { level: 4, name: 'On Monday' })).toHaveClass('text-sm')
    expect(screen.getByText('2 of them.')).toHaveClass('text-xs')
    expect(screen.getByRole('heading', { level: 2, name: 'Untitled panel’s part' })).toBeInTheDocument()
  })

  it('takes an icon, drawn in the bar’s place and not said', async () => {
    render(
      <Sheet defaultOpen>
        <SheetContent>
          <SheetTitle>Upgrade 9.4.0 → 9.5.0</SheetTitle>
          <SheetBody>
            <Section title="What it reaches" description="5 rules." icon={<svg data-testid="shield" />} action={<a href="#rules">All</a>}>
              <Section title="In production" icon={<svg data-testid="server" />} action={<a href="#production">Its rules</a>} />
            </Section>
          </SheetBody>
        </SheetContent>
      </Sheet>,
    )

    // Its name is its title alone.
    const title = await screen.findByRole('heading', { level: 3, name: 'What it reaches' })
    expect(title).toHaveClass('text-lg/6')
    expect(title.closest('header')?.innerHTML).not.toContain(BAR)
    const tile = screen.getByTestId('shield').parentElement
    expect(tile).toHaveAttribute('aria-hidden', 'true')
    expect(tile).toHaveClass('size-10', 'bg-surface-raised', 'accent:bg-brand-soft')
    // At the top of its words, which may wrap, its action on the title's line.
    expect(tile?.parentElement).toHaveClass('items-start')
    expect(screen.getByRole('link', { name: 'All' }).parentElement).toHaveClass('min-h-6')

    // A part of a part: a smaller tile, centred on a title without a description.
    const small = screen.getByTestId('server').parentElement
    expect(small).toHaveClass('size-8')
    expect(small?.parentElement).toHaveClass('items-center')
    expect(screen.getByRole('link', { name: 'Its rules' }).parentElement).toHaveClass('min-h-8')
    await expectAccessible()
  })

  it('draws its line under glass as elsewhere: the material’s dark hairline does not show in a dark sheet', () => {
    const { container } = render(<Section title="Alone" />)

    expect(container.querySelector('section')).toHaveClass('[[data-slot=section]+&]:border-border/70')
    expect(container.innerHTML).not.toContain('glass-hairline')
  })

  it('is an h2 on a page, under its h1, as large as in a sheet', () => {
    render(<Section title="Alone" />)

    expect(screen.getByRole('heading', { level: 2, name: 'Alone' })).toHaveClass('text-lg')
  })

  it('is accessible in a sheet', async () => {
    render(<Upgrade />)

    await screen.findByRole('heading', { name: 'What changed' })
    await expectAccessible()
  })
})
