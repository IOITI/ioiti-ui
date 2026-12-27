import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { expectAccessible } from '../../test/a11y.js'
import { theChart } from '../../test/fake-charts.js'
import { CandlestickChart } from '../candles/CandlestickChart.js'
import { usePlayedMoment } from '../lib/played.js'
import { fr } from '../locales/fr.js'
import { ChartGroup } from './ChartGroup.js'
import { FanChart } from './FanChart.js'
import { IoitiProvider } from './IoitiProvider.js'
import { LineChart } from './LineChart.js'
import { Playback } from './Playback.js'
import type { PlaybackProps } from './Playback.js'
import { Table, TableBody, TableCell, TableRow } from './Table.js'

const MINUTE = 60_000
const OPEN = Date.UTC(2026, 9, 12, 9)
const at = (minutes: number) => OPEN + minutes * MINUTE
/** Two hours, a point every ten minutes: 100 at nine, and one more each time; one is missing. */
const POINTS = Array.from({ length: 13 }, (_, index) => ({ t: at(index * 10), a: index === 9 ? null : 100 + index }))
const DAY = { from: at(0), to: at(120) }

const chart = <LineChart aria-label="Orders" data={POINTS} series={[{ key: 'a', label: 'Orders' }]} animated={false} timeZone="UTC" />
const day = (props: Partial<PlaybackProps> = {}, beside = chart) => (
  <ChartGroup>
    <Playback {...DAY} {...props} />
    {beside}
  </ChartGroup>
)
const handle = () => screen.getByRole<HTMLInputElement>('slider', { name: 'Moment' })
const button = (name: string) => screen.getByRole('button', { name })
/** Where the chart's line at the moment is, across it; none while all of it is shown. */
const lineAt = () => {
  const line = document.querySelector('line[stroke="var(--foreground)"]')
  return line ? Number(line.getAttribute('x1')) : null
}
/** The share of it that is played, as its fill says. */
const played = () => Number(screen.getByRole('group', { name: 'Playback' }).style.getPropertyValue('--played'))
const holds = (clientX = 0) => ({ clientX, pointerId: 1, pointerType: 'mouse', button: 0 })

afterEach(() => vi.restoreAllMocks())

describe('Playback', () => {
  it('shows all of the day at first, and is a button, a handle and a choice of speeds', async () => {
    const { container } = render(day())
    const group = screen.getByRole('group', { name: 'Playback' })
    expect(within(group).getByRole('button')).toHaveAccessibleName('Play')
    expect(handle()).toHaveAttribute('aria-valuetext', '11:00')
    expect(within(screen.getByRole('radiogroup', { name: 'Speed' })).getAllByRole('radio').map((each) => each.textContent)).toEqual(['1×', '2×', '4×'])
    expect(lineAt()).toBeNull()
    expect(container.querySelector('mask')).toBeNull()
    await expectAccessible(container)
  })

  it('goes by the keys to the chart’s next point, a tenth of the day, or an end, and says so once it is there', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(day({ onChange }))
    act(() => handle().focus())
    const steps = [
      ['{ArrowLeft}', '10:50', at(110)],
      ['{ArrowDown}', '10:40', at(100)],
      ['{ArrowRight}', '10:50', at(110)],
      ['{PageDown}', '10:38', at(98)],
      ['{ArrowUp}', '10:40', at(100)],
      ['{Home}', '09:00', at(0)],
      ['{ArrowLeft}', '09:00', at(0)],
      ['{PageUp}', '09:12', at(12)],
      ['{End}', '11:00', null],
    ] as const
    for (const [key, words, moment] of steps) {
      await user.keyboard(key)
      expect(handle()).toHaveAttribute('aria-valuetext', words)
      expect(onChange).toHaveBeenLastCalledWith(moment)
    }
    // Home then the arrow: it was there already.
    expect(onChange.mock.calls.filter(([moment]) => moment === at(0))).toHaveLength(1)
  })

  it('makes what is to come faint, with a line and a dot at the moment, on the line between two points', async () => {
    render(day({ defaultValue: at(60) }))
    const [middle, dot] = [lineAt()!, () => document.querySelector('circle.stroke-surface')!]
    const plot = document.querySelector('[data-plot], svg')!
    expect(plot).toBeInTheDocument()
    expect(document.querySelectorAll('mask rect')[1]).toHaveAttribute('width', String(middle))
    expect(dot()).toHaveAttribute('cx', String(middle))
    const before = Number(dot().getAttribute('cy'))

    act(() => handle().focus())
    fireEvent.keyDown(handle(), { key: 'PageUp' })
    expect(lineAt()).toBeGreaterThan(middle)
    expect(Number(dot().getAttribute('cy'))).toBeLessThan(before)
    expect(dot()).not.toHaveAttribute('visibility')
    // In a gap, there is no value to stand on.
    fireEvent.keyDown(handle(), { key: 'PageUp' })
    expect(handle()).toHaveAttribute('aria-valuetext', '10:24')
    fireEvent.keyDown(handle(), { key: 'ArrowRight' })
    expect(handle()).toHaveAttribute('aria-valuetext', '10:30')
    expect(dot()).toHaveAttribute('visibility', 'hidden')

    fireEvent.keyDown(handle(), { key: 'End' })
    await waitFor(() => expect(lineAt()).toBeNull())
    expect(document.querySelector('mask')).toBeNull()
  })

  it('plays to its end without a render, and shows all of the day again', async () => {
    const user = userEvent.setup()
    const [onChange, onPlayingChange, drawn] = [vi.fn(), vi.fn(), vi.fn((value: number) => String(value))]
    render(
      day(
        { duration: 500, onChange, onPlayingChange },
        <LineChart aria-label="Orders" data={POINTS} series={[{ key: 'a', label: 'Orders' }]} animated={false} timeZone="UTC" formatValue={drawn} />,
      ),
    )
    await user.click(button('Play'))
    expect(onPlayingChange).toHaveBeenLastCalledWith(true)
    await waitFor(() => expect(lineAt()).not.toBeNull())
    const renders = drawn.mock.calls.length
    const places = new Set<number | null>()
    await waitFor(() => {
      places.add(lineAt())
      expect(places.size).toBeGreaterThan(4)
    }, { interval: 10 })
    expect(drawn).toHaveBeenCalledTimes(renders)
    expect(onChange).not.toHaveBeenCalled()

    await waitFor(() => expect(button('Play')).toBeInTheDocument())
    expect(onPlayingChange).toHaveBeenLastCalledWith(false)
    // All of it shown is where it stood: there is nothing to tell.
    expect(onChange).not.toHaveBeenCalled()
    expect(lineAt()).toBeNull()
  })

  it('stands where it is paused, by its button or by Space on its handle, and goes on from there', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(day({ duration: 3000, onChange }))
    act(() => handle().focus())
    await user.keyboard(' ')
    await waitFor(() => expect(lineAt()).not.toBeNull())
    // Its words are not said all along to a reader who is on it.
    expect(handle()).toHaveAttribute('aria-valuetext', '11:00')
    await waitFor(() => expect(lineAt()).toBeGreaterThan(60))
    await user.keyboard(' ')
    expect(button('Play')).toBeInTheDocument()
    expect(onChange).toHaveBeenCalledTimes(1)
    const stands = onChange.mock.calls[0][0] as number
    expect(stands).toBeGreaterThan(at(0))
    expect(stands).toBeLessThan(at(120))
    expect(Number.isInteger(stands)).toBe(true)
    expect(handle()).toHaveAttribute('aria-valuetext', new Date(stands).toISOString().slice(11, 16))

    const [paused] = [lineAt()!]
    await user.click(button('Play'))
    await waitFor(() => expect(lineAt()).toBeGreaterThan(paused))
    await user.click(button('Pause'))
  })

  it('is held by the pointer: its clock waits, and it goes on once let go, wherever that is', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(day({ duration: 20_000, onChange }))
    fireEvent.pointerDown(handle(), holds())
    fireEvent.change(handle(), { target: { value: String(at(30) + 0.4) } })
    expect(lineAt()).not.toBeNull()
    expect(onChange).not.toHaveBeenCalled()
    fireEvent.pointerUp(document.body, holds())
    expect(onChange.mock.calls).toEqual([[at(30)]])

    await user.click(button('Play'))
    fireEvent.pointerDown(handle(), holds())
    fireEvent.change(handle(), { target: { value: String(at(90)) } })
    const held = lineAt()
    await act(() => new Promise((passed) => setTimeout(passed, 80)))
    expect(lineAt()).toBe(held)
    fireEvent.pointerUp(document.body, holds())
    await waitFor(() => expect(lineAt()).toBeGreaterThan(held!))
    expect(button('Pause')).toBeInTheDocument()
    expect(onChange).toHaveBeenCalledTimes(1)
    await user.click(button('Pause'))
  })

  it('is held by the page: a value it refuses goes back, and another button plays it', async () => {
    const user = userEvent.setup()
    const onPlayingChange = vi.fn()
    const { rerender } = render(day({ value: at(60), playing: false, onPlayingChange }))
    const middle = lineAt()
    act(() => handle().focus())
    fireEvent.keyDown(handle(), { key: 'Home' })
    expect(lineAt()).toBe(middle)
    expect(handle()).toHaveAttribute('aria-valuetext', '10:00')
    await user.click(button('Play'))
    expect(onPlayingChange).toHaveBeenCalledWith(true)
    expect(lineAt()).toBe(middle)
    rerender(day({ value: at(60), playing: true, duration: 500 }))
    await waitFor(() => expect(lineAt()).toBeGreaterThan(middle!))
    rerender(day({ value: null, playing: false }))
    await waitFor(() => expect(lineAt()).toBeNull())
  })

  it('shows all of another period, and stands where it did in one that has the moment', () => {
    // As in a browser, where it would glide there.
    Element.prototype.animate = vi.fn()
    try {
      const { rerender } = render(day({ defaultValue: at(30) }))
      expect(lineAt()).not.toBeNull()
      const [later, earlier] = [{ from: at(60), to: at(110) }, { from: at(-60), to: at(20) }]
      rerender(day(later))
      expect(lineAt()).toBeNull()
      expect(handle()).toHaveAttribute('aria-valuetext', '10:50')
      rerender(day({ from: at(20) }))
      expect(handle()).toHaveAttribute('aria-valuetext', '09:30')
      rerender(day(earlier))
      expect(handle()).toHaveAttribute('aria-valuetext', '09:20')
    } finally {
      Reflect.deleteProperty(Element.prototype, 'animate')
    }
  })

  it('plays another period from its start', async () => {
    const user = userEvent.setup()
    const { rerender } = render(day({ defaultValue: at(100), duration: 60_000 }))
    await user.click(button('Play'))
    await waitFor(() => expect(played()).toBeGreaterThan(100 / 120))
    rerender(day({ to: at(50), duration: 60_000 }))
    await waitFor(() => expect(played()).toBeLessThan(0.1))
    expect(button('Pause')).toBeInTheDocument()
    await user.click(button('Pause'))
  })

  it('goes from point to point with motion reduced', async () => {
    const user = userEvent.setup()
    render(<IoitiProvider reducedMotion="always">{day({ duration: 2400 })}</IoitiProvider>)
    const seen = new Set<string>()
    await user.click(button('Play'))
    await waitFor(() => {
      seen.add(document.querySelector<HTMLElement>('[role=group]')!.style.getPropertyValue('--played'))
      expect(seen.size).toBeGreaterThan(3)
    }, { interval: 10, timeout: 3000 })
    await user.click(button('Pause'))
    // Twelfths of the day: its points.
    for (const place of seen) expect((Number(place) * 12) % 1).toBeCloseTo(0, 6)
  })

  it('gives its moment to the page’s own figures, and lights the rows as they happen', async () => {
    const ORDERS = [
      { id: 'A', moment: at(10) },
      { id: 'B', moment: { from: at(30), to: at(70) } },
      { id: 'C', moment: { from: at(60), to: null } },
    ]
    function SoFar() {
      const moment = usePlayedMoment()
      return <output>{moment === null ? 'all' : (moment - OPEN) / MINUTE}</output>
    }
    render(
      day(
        {},
        <>
          <SoFar />
          <Table aria-label="Orders">
            <TableBody>
              {ORDERS.map(({ id, moment }) => (
                <TableRow key={id} moment={moment}>
                  <TableCell>{id}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </>,
      ),
    )
    const lit = () => screen.getAllByRole('row').filter((row) => row.hasAttribute('data-lit')).map((row) => row.textContent)
    const goTo = (minutes: number) => {
      fireEvent.pointerDown(handle(), holds())
      fireEvent.change(handle(), { target: { value: String(at(minutes)) } })
      fireEvent.pointerUp(handle(), holds())
    }
    expect(screen.getByRole('status')).toHaveTextContent('all')
    expect(lit()).toEqual([])
    goTo(5)
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('5'))
    expect(lit()).toEqual([])
    // A moment alone, for a while after it; a stretch, all along.
    goTo(12)
    expect(lit()).toEqual(['A'])
    goTo(16)
    expect(lit()).toEqual([])
    goTo(65)
    expect(lit()).toEqual(['B', 'C'])
    goTo(110)
    expect(lit()).toEqual(['C'])
    goTo(120)
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('all'))
    expect(lit()).toEqual([])
  })

  it('lights the rows of the moment it first stands at', () => {
    render(
      day(
        { defaultValue: at(65) },
        <Table aria-label="Orders">
          <TableBody>
            <TableRow moment={{ from: at(30), to: at(70) }}>
              <TableCell>During</TableCell>
            </TableRow>
            <TableRow moment={at(10)}>
              <TableCell>Before</TableCell>
            </TableRow>
          </TableBody>
        </Table>,
      ),
    )
    expect(screen.getByRole('row', { name: 'During' })).toHaveAttribute('data-lit')
    expect(screen.getByRole('row', { name: 'Before' })).not.toHaveAttribute('data-lit')
  })

  it('plays the steps of a FanChart, in the words it is given', () => {
    render(
      <ChartGroup>
        <Playback from={0} to={4} defaultValue={1.5} formatTime={(step) => `Day ${Math.floor(step)}`} speeds={[1]} />
        <FanChart
          aria-label="Expected"
          animated={false}
          data={[0, 1, 2, 3, 4].map((x) => ({ x, low: x, high: x + 4, real: x < 3 ? x * 2 : null }))}
          bands={[{ label: 'Range', lower: 'low', upper: 'high' }]}
          lines={[{ key: 'real', label: 'Actual' }]}
        />
      </ChartGroup>,
    )
    expect(handle()).toHaveAttribute('aria-valuetext', 'Day 1')
    expect(screen.queryByRole('radiogroup')).not.toBeInTheDocument()
    expect(document.querySelector('circle.stroke-surface')).toHaveAttribute('cx', String(lineAt()))
    act(() => handle().focus())
    fireEvent.keyDown(handle(), { key: 'ArrowRight' })
    expect(handle()).toHaveAttribute('aria-valuetext', 'Day 2')
  })

  it('makes faint the candles to come, and reads the bar it has come to', async () => {
    const bars = POINTS.map(({ t }, index) => ({ t, open: 10 + index, high: 12 + index, low: 9 + index, close: 11 + index }))
    render(day({}, <CandlestickChart aria-label="Share" data={bars} timeZone="UTC" animated={false} />))
    const plot = screen.getByRole('application')
    expect(plot).not.toHaveAttribute('data-played')
    act(() => handle().focus())
    fireEvent.keyDown(handle(), { key: 'ArrowLeft' })
    // Thirteen bars across 300 px, the last but one at its left.
    expect(plot).toHaveAttribute('data-played')
    expect(parseFloat(plot.style.getPropertyValue('--played-to'))).toBeCloseTo((11 / 13) * 300, 3)
    expect(plot.style.getPropertyValue('--played-line')).toBe('visible')
    await waitFor(() => expect(document.body).toHaveTextContent(/12 Oct, 10:50/))
    // Half of its ten minutes later, in the middle of its bar.
    fireEvent.pointerDown(handle(), holds())
    fireEvent.change(handle(), { target: { value: String(at(35)) } })
    expect(parseFloat(plot.style.getPropertyValue('--played-to'))).toBeCloseTo((3.5 / 13) * 300, 3)
    // Out of what is in view, no line stands at its edge.
    act(() => theChart().show({ from: 6, to: 12 }))
    expect([plot.style.getPropertyValue('--played-to'), plot.style.getPropertyValue('--played-line')]).toEqual(['0px', 'hidden'])
    fireEvent.pointerUp(handle(), holds())
    fireEvent.keyDown(handle(), { key: 'End' })
    expect(plot).not.toHaveAttribute('data-played')
  })

  it('speaks the language it is given, and says to its developer where it plays nothing', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    render(
      <IoitiProvider locale="fr-FR" messages={fr}>
        <Playback from={at(0)} to={at(120)} speeds={[1, 1.5]} />
      </IoitiProvider>,
    )
    expect(screen.getByRole('group', { name: 'Relecture' })).toBeInTheDocument()
    expect(button('Lecture')).toBeInTheDocument()
    expect(screen.getByRole('slider', { name: 'Moment' })).toBeInTheDocument()
    expect(within(screen.getByRole('radiogroup', { name: 'Vitesse' })).getAllByRole('radio').map((each) => each.textContent)).toEqual(['1×', '1,5×'])
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('outside a ChartGroup'))
  })

  it('leaves the charts whole as it is taken off the page', async () => {
    function Page() {
      const [there, setThere] = useState(true)
      return (
        <ChartGroup>
          {there && <Playback {...DAY} defaultValue={at(30)} />}
          <button onClick={() => setThere(false)}>Close</button>
          {chart}
        </ChartGroup>
      )
    }
    const user = userEvent.setup()
    render(<Page />)
    expect(lineAt()).not.toBeNull()
    await user.click(button('Close'))
    expect(lineAt()).toBeNull()
  })
})
