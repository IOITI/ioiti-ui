import { render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { IoitiProvider } from './IoitiProvider.js'
import { Sparkline } from './Sparkline.js'

describe('Sparkline', () => {
  it('says what it shows, from its first value to its last', () => {
    render(<Sparkline label="Orders per day" values={[120, 90, 200, 180]} />)
    expect(screen.getByRole('img', { name: 'Orders per day: from 120 to 180, high 200, low 90' })).toBeInTheDocument()
  })

  it('takes the colour of its direction, or the tone given', () => {
    const { container, rerender } = render(<Sparkline values={[3, 5, 8]} />)
    expect(container.querySelector('path[stroke]')).toHaveAttribute('stroke', 'var(--chart-positive)')

    rerender(<Sparkline values={[3, 5, 8]} tone="negative" />)
    expect(container.querySelector('path[stroke]')).toHaveAttribute('stroke', 'var(--chart-negative)')

    rerender(<Sparkline values={[3, 5, 8]} tone="neutral" />)
    expect(container.querySelector('path[stroke]')).toHaveAttribute('stroke', 'var(--chart-series)')
  })

  it('draws bars from zero, each in the colour of its sign', () => {
    const { container } = render(<Sparkline variant="bars" values={[40, -25, 10]} />)
    const fills = Array.from(container.querySelectorAll('rect')).map((bar) => bar.getAttribute('fill'))
    expect(fills).toEqual(['var(--chart-positive)', 'var(--chart-negative)', 'var(--chart-positive)'])
  })

  it('draws nothing without a value', () => {
    const { container } = render(<Sparkline values={[]} />)
    expect(container).toBeEmptyDOMElement()
  })
})

describe('a Sparkline given new values', () => {
  const WEEK = [10, 40, 20, 50, 30]
  const line = (container: HTMLElement) => container.querySelector('path[stroke]')!.getAttribute('d')!
  /** Where the points of its line are, from the left, rounded. */
  const points = (container: HTMLElement) => (line(container).match(/(?:M|C[^C]* )(-?[\d.]+) -?[\d.]+(?=C|M|$)/g) ?? []).map((step) => Math.round(Number(step.trim().split(/[MC ]/).slice(-2)[0])))
  const end = (container: HTMLElement) => ['cx', 'cy'].map((name) => Math.round(Number(container.querySelector('circle')!.getAttribute(name))))

  it('moves its line along as a value comes, its end marked all the way', async () => {
    const { container, rerender } = render(<Sparkline values={WEEK} width={104} height={24} />)
    expect(points(container)).toEqual([2, 27, 52, 77, 102])
    const at = end(container)
    rerender(<Sparkline values={[...WEEK.slice(1), 50]} width={104} height={24} />)
    // The five there were where they stood, the new one out of sight: its end is still where the line leaves the box.
    expect(points(container)).toEqual([2, 27, 52, 77, 102, 127])
    expect(end(container)).toEqual(at)
    await waitFor(() => expect(points(container)).toEqual([2, 27, 52, 77, 102]))
    expect(end(container)).toEqual([102, 2])
  })

  it('moves its bars along, those that leave with them', async () => {
    const bars = (values: number[]) => <Sparkline variant="bars" values={values} width={100} height={24} />
    const { container, rerender } = render(bars([10, -40, 20, 50]))
    const lefts = () => [...container.querySelectorAll('rect')].map((bar) => Number(bar.getAttribute('x')))
    const gone = () => [...container.querySelectorAll('path')].map((path) => path.getAttribute('d'))
    const [before, step] = [lefts(), 25]
    expect(gone()).toEqual([null, null])
    rerender(bars([-40, 20, 50, 30]))
    expect(lefts()).toEqual(before.map((left) => expect.closeTo(left + step, 6)))
    expect(gone()).toEqual([expect.stringContaining(`M${before[0]} `), null])
    await waitFor(() => expect(lefts()).toEqual(before))
    expect(gone()).toEqual([null, null])
  })

  it('is drawn at once where its values are another trend, or motion is reduced', () => {
    const drawn = (values: number[]) => {
      const { container, unmount } = render(<Sparkline values={values} />)
      const d = line(container)
      unmount()
      return d
    }
    const { container, rerender } = render(<Sparkline values={WEEK} />)
    rerender(<Sparkline values={[5, 3, 9, 1]} />)
    expect(line(container)).toBe(drawn([5, 3, 9, 1]))

    const reduced = (values: number[]) => (
      <IoitiProvider reducedMotion="always">
        <Sparkline values={values} />
      </IoitiProvider>
    )
    const still = render(reduced(WEEK))
    still.rerender(reduced([...WEEK.slice(1), 50]))
    expect(line(still.container)).toBe(drawn([...WEEK.slice(1), 50]))
  })
})
