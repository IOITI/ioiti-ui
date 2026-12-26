// What was cut short, late or shared as it moved, component by component: each held by what is drawn, on the page's own
// frames.
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MotionConfig } from 'framer-motion'
import { useEffect } from 'react'
import { describe, expect, it } from 'vitest'

import { useToast } from './toast-context.js'
import { ToastProvider } from './ToastProvider.js'
import { BarChart } from './ui/bar-chart.js'
import { RadioGroup } from './ui/form.js'
import { FunnelChart } from './ui/funnel-chart.js'
import { RecoveryLedger } from './ui/recovery-ledger.js'
import { SkeletonReveal } from './ui/skeleton.js'
import { ComparisonTable } from './ui/smart-comparison.js'
import { StatCard } from './ui/stat-card.js'

const wait = (ms: number) => act(() => new Promise<void>((resolve) => setTimeout(resolve, ms)))

describe('a chart read', () => {
  it('keeps the words of its tooltip as it fades, then lets go of them', async () => {
    const { container } = render(<BarChart data={[{ label: 'Mon', orders: 4 }, { label: 'Tue', orders: 7 }]} series={[{ key: 'orders', label: 'Orders' }]} animated={false} />)
    const chart = container.querySelector('svg')!
    fireEvent.keyDown(chart, { key: 'ArrowRight' })
    const words = () => container.querySelector('.pointer-events-none ul')
    expect(words()).toHaveTextContent('Orders')
    fireEvent.blur(chart)
    expect(words()).toHaveTextContent('Orders')
    await waitFor(() => expect(words()).toBeNull())
  })
})

describe('a funnel that has arrived', () => {
  const STAGES = [{ label: 'Seen', value: 100 }, { label: 'Tried', value: 60 }, { label: 'Bought', value: 30 }, { label: 'Back', value: 12 }]

  it('answers the pointer and the keys at once', async () => {
    const { container } = render(<FunnelChart stages={STAGES} />)
    const last = () => Number((container.querySelector('path[fill="url(#fg-2)"]') as SVGElement).style.opacity || container.querySelector('path[fill="url(#fg-2)"]')!.getAttribute('opacity'))
    await waitFor(() => expect(last()).toBe(1), { timeout: 3000 })
    fireEvent.keyDown(container.querySelector('svg')!, { key: 'ArrowDown' })
    await wait(320)
    expect(last()).toBeLessThan(0.5)
  })
})

describe('a ledger of many entries', () => {
  it('is there in half a second, its last entry too', async () => {
    const entries = Array.from({ length: 30 }, (_, index) => ({ id: `v${index}`, action: `Saved ${index}`, description: 'Prices' }))
    render(<RecoveryLedger entries={entries} />)
    await wait(700)
    const last = screen.getAllByRole('listitem').at(-1)!
    expect(Number(last.style.opacity)).toBe(1)
  })
})

describe('a toast being read', () => {
  it('stays, however many come behind it', async () => {
    let show!: ReturnType<typeof useToast>
    function Capture() {
      const toast = useToast()
      useEffect(() => {
        show = toast
      }, [toast])
      return null
    }
    render(<ToastProvider><Capture /></ToastProvider>)
    act(() => show({ title: 'Read me' }))
    for (let index = 1; index <= 8; index += 1) act(() => show({ title: `Event ${index}` }))
    expect(screen.getByText('Read me')).toBeInTheDocument()
  })
})

describe('the marker of a tile, where motion is reduced', () => {
  it('goes from point to point at once', async () => {
    const user = userEvent.setup()
    const { container } = render(
      <MotionConfig reducedMotion="always">
        <StatCard label="Orders" value={9} trend={[2, 30, 9]} format={String} />
      </MotionConfig>,
    )
    await user.tab()
    await user.keyboard('{ArrowLeft}')
    await wait(50)
    const marker = container.querySelector('circle.stroke-surface')!
    const from = marker.getAttribute('cx')
    await user.keyboard('{ArrowLeft}')
    await wait(40)
    const soon = marker.getAttribute('cx')
    await wait(600)
    expect(soon).not.toBe(from)
    expect(soon).toBe(marker.getAttribute('cx'))
  })
})

describe('two of a kind on one page', () => {
  it('have each their own mark: radio groups of one name in two forms, tables compared', () => {
    const plans = [{ id: 'solo', name: 'Solo', tagline: 'One', price: '€9' }, { id: 'team', name: 'Team', tagline: 'Ten', price: '€29' }]
    const { container } = render(
      <>
        <form><RadioGroup aria-label="One" name="plan" value="a" options={[{ value: 'a', label: 'A' }]} /></form>
        <form><RadioGroup aria-label="Two" name="plan" value="a" options={[{ value: 'a', label: 'A' }]} /></form>
        <ComparisonTable plans={plans} categories={[]} />
        <ComparisonTable plans={plans} categories={[]} />
      </>,
    )
    // framer-motion hides the one it takes for the former place of the other.
    const dots = [...container.querySelectorAll<HTMLElement>('.size-2.rounded-full')]
    const pills = [...container.querySelectorAll<HTMLElement>('.absolute.inset-0.bg-surface')]
    expect(dots).toHaveLength(2)
    expect(pills).toHaveLength(2)
    for (const mark of [...dots, ...pills]) expect(mark.style.visibility).not.toBe('hidden')
  })
})

describe('content after its skeleton', () => {
  it('has no filter left on it, which would keep the glass in it from the page', async () => {
    const reveal = (loading: boolean) => <SkeletonReveal loading={loading} skeleton={<i>…</i>}><p>Orders</p></SkeletonReveal>
    const { rerender } = render(reveal(true))
    rerender(reveal(false))
    await wait(900)
    expect(screen.getByText('Orders').parentElement!.style.filter).toBe('')
  })
})
