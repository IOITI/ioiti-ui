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
    expect(title).toHaveClass('text-xl', 'font-semibold', 'text-foreground')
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
    // Deeper still, a panel's title's size.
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

  it('is an h3 in a dialog, a step smaller than in a sheet: never larger than the dialog’s title', () => {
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

  it('is an h3 in a panel with a title, at its title’s size; an h2 in one without', () => {
    render(
      <>
        <Panel title="Latest orders">
          <Section title="This week" description="12 orders.">
            <p>…</p>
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
    expect(part).toHaveClass('text-sm', 'font-semibold')
    expect(part.parentElement).not.toHaveClass(BAR)
    expect(screen.getByText('12 orders.')).toHaveClass('text-xs')
    expect(screen.getByRole('heading', { level: 2, name: 'Untitled panel’s part' })).toBeInTheDocument()
  })

  it('is an h2 on a page, under its h1, as large as in a sheet', () => {
    render(<Section title="Alone" />)

    expect(screen.getByRole('heading', { level: 2, name: 'Alone' })).toHaveClass('text-xl')
  })

  it('is accessible in a sheet', async () => {
    render(<Upgrade />)

    await screen.findByRole('heading', { name: 'What changed' })
    await expectAccessible()
  })
})
