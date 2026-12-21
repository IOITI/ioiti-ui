import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { expectAccessible } from '../../test/a11y.js'
import { fr } from '../locales/fr.js'
import { IoitiProvider } from './IoitiProvider.js'
import { Meter } from './KpiTile.js'

const WINDOW = [
  { label: 'System prompt', ratio: 0.06 },
  { label: 'Tools', ratio: 0.12 },
  { label: 'The conversation', ratio: 0.24 },
]

/** The segments a meter of parts draws, in their order. */
const segmentsOf = (meter: HTMLElement) => [...(meter.firstElementChild?.children ?? [])] as HTMLElement[]

/** French's spaces made plain ones, to read a text. */
const plain = (text: string | null) => text?.replace(/[\u00a0\u202f]/g, ' ')

describe('a meter', () => {
  it('fills its track to its ratio, in its tone, and says its share', () => {
    render(<Meter label="Disk" ratio={0.82} tone="warning" />)
    const meter = screen.getByRole('meter', { name: 'Disk' })
    expect(meter).toHaveAttribute('aria-valuenow', '82')
    expect(meter).not.toHaveAttribute('aria-valuetext')
    const fill = meter.firstElementChild as HTMLElement
    expect(fill.style.width).toBe('82%')
    expect(fill.className).toMatch(/bg-warning/)
  })

  it('keeps a ratio out of its range at its ends', () => {
    render(
      <>
        <Meter label="Over" ratio={1.4} />
        <Meter label="Under" ratio={-0.2} />
        <Meter label="Unknown" ratio={Number.NaN} />
      </>,
    )
    expect(screen.getByRole('meter', { name: 'Over' })).toHaveAttribute('aria-valuenow', '100')
    expect(screen.getByRole('meter', { name: 'Under' })).toHaveAttribute('aria-valuenow', '0')
    expect(screen.getByRole('meter', { name: 'Unknown' })).toHaveAttribute('aria-valuenow', '0')
  })
})

describe('a meter of parts', () => {
  it('draws each part in the compare colours, in their order, sharing the fill', () => {
    render(<Meter label="Context window" ratio={0.42} parts={WINDOW} />)
    const meter = screen.getByRole('meter', { name: 'Context window' })
    expect(meter).toHaveAttribute('aria-valuenow', '42')
    expect((meter.firstElementChild as HTMLElement).style.width).toBe('42%')
    const segments = segmentsOf(meter)
    expect(segments.map((segment) => segment.style.backgroundColor)).toEqual([
      'var(--chart-compare-1)',
      'var(--chart-compare-2)',
      'var(--chart-compare-3)',
    ])
    expect(segments.map((segment) => Number(segment.style.flexGrow))).toEqual([0.06, 0.12, 0.24])
  })

  it('says each part with its share of the whole, in the locale’s list', () => {
    render(<Meter label="Context window" ratio={0.42} parts={WINDOW} />)
    expect(screen.getByRole('meter')).toHaveAttribute('aria-valuetext', '42%: System prompt 6.0%, Tools 12% and The conversation 24%')
  })

  it('draws the parts after the fourth as one grey segment, and draws none for a part of nothing', () => {
    render(
      <Meter
        label="Storage"
        ratio={0.9}
        parts={[
          { label: 'Photos', ratio: 0.3 },
          { label: 'Mail', ratio: 0 },
          { label: 'Apps', ratio: 0.2 },
          { label: 'Music', ratio: 0.1 },
          { label: 'Notes', ratio: 0.2 },
          { label: 'Backups', ratio: 0.1 },
        ]}
      />,
    )
    const segments = segmentsOf(screen.getByRole('meter'))
    expect(segments.map((segment) => segment.style.backgroundColor)).toEqual([
      'var(--chart-compare-1)',
      'var(--chart-compare-3)',
      'var(--chart-compare-4)',
      'var(--chart-muted)',
    ])
    // The fifth and the sixth together; Mail, of nothing, has no segment but is said.
    expect(Number(segments[3].style.flexGrow)).toBeCloseTo(0.3)
    expect(screen.getByRole('meter').getAttribute('aria-valuetext')).toContain('Mail 0.0%')
  })

  it('scales parts that sum to more than its ratio into it', () => {
    render(
      <Meter
        label="Quota"
        ratio={0.5}
        parts={[
          { label: 'Reads', ratio: 0.6 },
          { label: 'Writes', ratio: 0.4 },
        ]}
      />,
    )
    expect(screen.getByRole('meter')).toHaveAttribute('aria-valuetext', '50%: Reads 30% and Writes 20%')
  })

  it('tints its track with its tone, the parts keeping their colours', () => {
    render(<Meter label="Context window" ratio={0.93} tone="danger" parts={WINDOW} />)
    const meter = screen.getByRole('meter')
    expect(meter.className).toMatch(/bg-negative/)
    expect(segmentsOf(meter)[0].style.backgroundColor).toBe('var(--chart-compare-1)')
  })

  it('says its parts in French', () => {
    render(
      <IoitiProvider locale="fr-FR" messages={fr}>
        <Meter label="Fenêtre de contexte" ratio={0.42} parts={WINDOW.map((part, index) => ({ ...part, label: ['Instructions', 'Outils', 'La conversation'][index] }))} />
      </IoitiProvider>,
    )
    expect(plain(screen.getByRole('meter').getAttribute('aria-valuetext'))).toBe('42 % : Instructions 6,0 %, Outils 12 % et La conversation 24 %')
  })

  it('holds to axe, with its parts and its scale', async () => {
    const { container } = render(<Meter label="Context window" ratio={0.42} parts={WINDOW} scale={['0', '200k']} />)
    await expectAccessible(container)
  })
})
