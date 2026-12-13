import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { expectAccessible } from '../../test/a11y.js'
import { AnnotatedSection } from './AnnotatedSection.js'
import { Panel } from './Panel.js'
import { Section } from './Section.js'
import { Sheet, SheetBody, SheetContent, SheetHeader, SheetTitle } from './ui/flysheet.js'

/** A record's sheet: a part beside what it holds, a part of it, and a Section after it. */
function Upgrade() {
  return (
    <Sheet defaultOpen>
      <SheetContent size="lg">
        <SheetHeader>
          <SheetTitle>Upgrade 9.4.0 → 9.5.0</SheetTitle>
        </SheetHeader>
        <SheetBody>
          <AnnotatedSection id="changes" title="What changed" description="1 change in 1 version." action={<a href="#notes">Its notes</a>}>
            <Section title="9.5.0">
              <p>Lowercase process names.</p>
            </Section>
          </AnnotatedSection>
          <Section title="What it reaches">
            <p>5 rules.</p>
          </Section>
        </SheetBody>
      </SheetContent>
    </Sheet>
  )
}

describe('an annotated section', () => {
  it('puts its title, its description and its action in a column, what it holds in another', async () => {
    render(<Upgrade />)

    const title = await screen.findByRole('heading', { level: 3, name: 'What changed' })
    const head = title.closest('header')
    expect(head).toContainElement(screen.getByText('1 change in 1 version.'))
    expect(head).toContainElement(screen.getByRole('link', { name: 'Its notes' }))
    const body = screen.getByText('Lowercase process names.').closest('section')?.parentElement
    expect(head?.nextElementSibling).toBe(body)
    // Side by side where there is room for both, what it holds taking the rest (e2e/keyboard.spec.ts sees it laid out).
    expect(head?.parentElement).toHaveClass('flex', 'flex-wrap')
    expect(head?.parentElement).toHaveAttribute('id', 'changes')
    expect(body).toHaveClass('grow-999', 'basis-80')
    expect(title).toHaveClass('text-base', 'font-semibold')
  })

  it('holds parts one level under its title, and goes with a Section: a line between the two', async () => {
    render(<Upgrade />)

    expect(await screen.findByRole('heading', { level: 4, name: '9.5.0' })).toHaveClass('text-base')
    const annotated = screen.getByRole('heading', { name: 'What changed' }).closest('section')
    const next = screen.getByRole('heading', { name: 'What it reaches' }).closest('section')
    expect(next?.previousElementSibling).toBe(annotated)
    expect(annotated).toHaveAttribute('data-slot', 'section')
    expect(next).toHaveClass('[[data-slot=section]+&]:border-t')
  })

  it('is an h3 in a panel, a step smaller than its title; an h2 on a page', () => {
    render(
      <>
        <Panel title="Settings">
          <AnnotatedSection title="The shop" description="What customers see.">
            <p>…</p>
          </AnnotatedSection>
        </Panel>
        <AnnotatedSection title="Alone" />
      </>,
    )

    expect(screen.getByRole('heading', { level: 3, name: 'The shop' })).toHaveClass('text-base', 'font-semibold')
    expect(screen.getByText('What customers see.')).toHaveClass('text-sm')
    const alone = screen.getByRole('heading', { level: 2, name: 'Alone' })
    expect(alone).toHaveClass('text-base')
    // Nothing to hold: no empty column.
    expect(alone.closest('header')?.nextElementSibling).toBeNull()
  })

  it('is accessible in a sheet', async () => {
    render(<Upgrade />)

    await screen.findByRole('heading', { name: 'What changed' })
    await expectAccessible()
  })
})
