import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { expectAccessible } from '../../test/a11y.js'
import { fr } from '../locales/fr.js'
import { ContextMeter } from './ContextMeter.js'
import { IoitiProvider } from './IoitiProvider.js'
import { Popover } from './Popover.js'
import { Button } from './ui/button.js'

const PARTS = [
  { label: 'The conversation', value: 49_200 },
  { label: 'Tools', value: 24_000 },
  { label: 'System prompt', value: 12_000 },
]

/** What a screen reader reads of a node: its text, what is hidden from it left out. */
const spoken = (node: Node): string =>
  node instanceof Element && node.getAttribute('aria-hidden') === 'true' ? '' : node.nodeType === Node.TEXT_NODE ? (node.textContent ?? '') : [...node.childNodes].map(spoken).join('')

/** The headline's two lines as they are read: the figure and what it is, then its shares. The line not read keeps its room, unseen. */
const headline = (container: HTMLElement) =>
  [...container.querySelectorAll('p:not([aria-hidden])')].slice(0, 2).map((line) => spoken(line).replace(/\s+/g, ' ').trim())

/** French's spaces made plain ones, to read a text. */
const plain = (text: string | null | undefined) => text?.replace(/[\u00a0\u202f]/g, ' ')

describe('a context meter', () => {
  it('says what the window holds of what it can, its share and the room left', () => {
    const { container } = render(<ContextMeter total={200_000} parts={PARTS} model="Opus 5.5" />)
    expect(headline(container)).toEqual(['85.2k of 200k', '43% · 114.8k free'])
    const meter = screen.getByRole('meter', { name: 'Context window Opus 5.5' })
    expect(meter).toHaveAttribute('aria-valuenow', '43')
    expect(meter).toHaveAttribute('aria-valuetext', '43%: The conversation 25%, Tools 12% and System prompt 6.0%')
  })

  it('lists its parts as one stop of the keyboard, each named by its figure and share', () => {
    render(<ContextMeter total={200_000} parts={PARTS} />)
    const toolbar = screen.getByRole('toolbar', { name: 'What the window holds' })
    expect(toolbar).toHaveAttribute('aria-orientation', 'vertical')
    const rows = within(toolbar).getAllByRole('button')
    expect(rows.map((row) => row.textContent?.replace(/\s+/g, ' ').trim())).toEqual([
      'The conversation 49.2k 25%',
      'Tools 24k 12%',
      'System prompt 12k 6.0%',
    ])
    expect(screen.getByRole('button', { name: 'Tools 24k 12%' })).toHaveAttribute('aria-pressed', 'false')
    expect(rows.map((row) => row.tabIndex)).toEqual([0, -1, -1])
  })

  it('names what the parts leave of what is used a part of its own, in grey', () => {
    const { container } = render(<ContextMeter total={200_000} used={90_000} parts={PARTS} />)
    const other = screen.getByRole('button', { name: 'Other 4.8k 2.4%' })
    expect((other.querySelector('[aria-hidden]') as HTMLElement).style.background).toBe('var(--chart-muted)')
    const segments = [...(screen.getByRole('meter').firstElementChild?.children ?? [])] as HTMLElement[]
    expect(segments.map((segment) => segment.style.backgroundColor)).toEqual([
      'var(--chart-compare-1)',
      'var(--chart-compare-2)',
      'var(--chart-compare-3)',
      'var(--chart-muted)',
    ])
    expect(headline(container)[0]).toBe('90k of 200k')
  })

  it('reads the part the arrows reach, keeps the one pressed, and lets it go with Escape', async () => {
    const user = userEvent.setup()
    const { container } = render(
      <>
        <button type="button">Before</button>
        <ContextMeter total={200_000} parts={PARTS} />
        <button type="button">After</button>
      </>,
    )
    await user.click(screen.getByRole('button', { name: 'Before' }))
    // Arriving on the parts reads none: the whole stays in the headline.
    await user.tab()
    expect(screen.getByRole('button', { name: /^The conversation/ })).toHaveFocus()
    expect(headline(container)).toEqual(['85.2k of 200k', '43% · 114.8k free'])

    await user.keyboard('{ArrowDown}')
    expect(screen.getByRole('button', { name: /^Tools/ })).toHaveFocus()
    expect(headline(container)).toEqual(['24k Tools', '12% · 28% of what is used'])
    await user.keyboard('{ArrowUp}')
    expect(headline(container)).toEqual(['49.2k The conversation', '25% · 58% of what is used'])
    await user.keyboard('{End}')
    expect(screen.getByRole('button', { name: /^System prompt/ })).toHaveFocus()
    await user.keyboard('{ArrowDown}')
    expect(screen.getByRole('button', { name: /^System prompt/ })).toHaveFocus()
    expect(headline(container)).toEqual(['12k System prompt', '6.0% · 14% of what is used'])
    await user.keyboard('{Home}{ArrowDown}')

    // Pressed, the part stays in the headline once the focus is gone; one stop still, on it.
    await user.keyboard('{Enter}')
    expect(screen.getByRole('button', { name: /^Tools/ })).toHaveAttribute('aria-pressed', 'true')
    await user.tab()
    expect(screen.getByRole('button', { name: 'After' })).toHaveFocus()
    expect(headline(container)).toEqual(['24k Tools', '12% · 28% of what is used'])
    await user.tab({ shift: true })
    expect(screen.getByRole('button', { name: /^Tools/ })).toHaveFocus()

    await user.keyboard('{Escape}')
    expect(screen.getByRole('button', { name: /^Tools/ })).toHaveAttribute('aria-pressed', 'false')
    expect(headline(container)).toEqual(['85.2k of 200k', '43% · 114.8k free'])
  })

  it('reads the part under the pointer, a row or a segment, and goes back to the whole after a click lets it go', async () => {
    const user = userEvent.setup()
    const { container } = render(
      <ContextMeter
        total={100_000}
        parts={[
          { label: 'Conversation', value: 30_000 },
          { label: 'Tools', value: 10_000 },
          { label: 'Prompt', value: 5_000 },
          { label: 'Memory', value: 3_000 },
          { label: 'Files', value: 1_500 },
          { label: 'Notes', value: 500 },
        ]}
      />,
    )
    await user.hover(screen.getByRole('button', { name: /^Tools/ }))
    expect(headline(container)).toEqual(['10k Tools', '10% · 20% of what is used'])
    await user.unhover(screen.getByRole('button', { name: /^Tools/ }))
    expect(headline(container)[1]).toBe('50% · 50k free')

    // The grey segment draws the fifth part and the sixth together.
    const segments = [...(screen.getByRole('meter').firstElementChild?.children ?? [])] as HTMLElement[]
    expect(segments).toHaveLength(5)
    await user.hover(segments[4])
    expect(headline(container)).toEqual(['2k Other', '2.0% · 4.0% of what is used'])
    expect(segments[0]).toHaveClass('opacity-35')
    expect(segments[4]).not.toHaveClass('opacity-35')
    await user.unhover(segments[4])

    // A click presses the row: a second click lets it go, and the whole comes back once the pointer leaves.
    const files = screen.getByRole('button', { name: /^Files/ })
    await user.click(files)
    expect(files).toHaveAttribute('aria-pressed', 'true')
    await user.click(files)
    await user.unhover(files)
    expect(files).toHaveAttribute('aria-pressed', 'false')
    expect(headline(container)[1]).toBe('50% · 50k free')
  })

  it('keeps the headline as tall whatever is read: the line of the whole and the line of a part in one place', async () => {
    const user = userEvent.setup()
    const { container } = render(<ContextMeter total={200_000} parts={[...PARTS, { label: 'Files attached, and what was read from them', value: 6_400 }]} />)
    const lines = () => [...container.querySelectorAll('p')].slice(1).map((line) => [line.getAttribute('aria-hidden'), line.classList.contains('invisible')])
    expect(lines()).toEqual([
      [null, false],
      ['true', true],
    ])
    const files = screen.getByRole('button', { name: 'Files attached, and what was read from them 6.4k 3.2%' })
    await user.hover(files)
    expect(lines()).toEqual([
      ['true', true],
      [null, false],
    ])
    // Its name is cut beside its figure, never in its row, which keeps the lines it takes in medium, pressed or not.
    expect(headline(container)[0]).toBe('6.4k Files attached, and what was read from them')
    expect(files.querySelector('.truncate')).toBeNull()
    expect(files.querySelector('[data-label]')).toHaveAttribute('data-label', 'Files attached, and what was read from them')
  })

  it('warns in words from its thresholds, its own or the default ones', async () => {
    const { container, rerender } = render(<ContextMeter total={100_000} used={80_000} />)
    expect(headline(container)[1]).toBe('80% Filling up · 20k free')
    expect(screen.getByText('80%')).toHaveClass('text-warning')
    expect(screen.getByRole('meter')).toHaveClass('bg-warning/15')

    // The badge's word rolls to the next: the one before leaves first.
    rerender(<ContextMeter total={100_000} used={92_000} />)
    await waitFor(() => expect(headline(container)[1]).toBe('92% Nearly full · 8k free'))
    expect(screen.getByText('92%')).toHaveClass('text-negative')

    rerender(<ContextMeter total={100_000} used={100_000} />)
    await waitFor(() => expect(headline(container)[1]).toBe('100% Full'))

    rerender(<ContextMeter total={100_000} used={60_000} thresholds={{ warning: 0.5, danger: 0.95 }} />)
    await waitFor(() => expect(headline(container)[1]).toBe('60% Filling up · 40k free'))

    rerender(<ContextMeter total={100_000} used={40_000} />)
    expect(headline(container)[1]).toBe('40% · 60k free')
    expect(screen.queryByRole('toolbar')).not.toBeInTheDocument()
  })

  it('takes its own name, figures, action and words', () => {
    render(
      <ContextMeter total={8_192} used={2_048} label="Memory" formatValue={(value) => `${value} t`} action={<button type="button">Compact</button>}>
        <p>Older turns are summarised.</p>
      </ContextMeter>,
    )
    expect(screen.getByRole('meter', { name: 'Memory' })).toBeInTheDocument()
    expect(screen.getByText('of 8192 t')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Compact' })).toBeInTheDocument()
    expect(screen.getByText('Older turns are summarised.')).toBeInTheDocument()
  })

  it('keeps a popover open while Escape lets a part go, and leaves the next Escape to it', async () => {
    const user = userEvent.setup()
    render(
      <Popover label="Context window" trigger={<Button>Context</Button>}>
        <ContextMeter total={200_000} parts={PARTS} />
      </Popover>,
    )
    await user.click(screen.getByRole('button', { name: 'Context' }))
    const dialog = await screen.findByRole('dialog', { name: 'Context window' })
    const tools = within(dialog).getByRole('button', { name: /^Tools/ })
    tools.focus()
    await user.keyboard('{Enter}{Escape}')
    expect(tools).toHaveAttribute('aria-pressed', 'false')
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  })

  it('leaves Escape to the page when nothing is pressed', async () => {
    const user = userEvent.setup()
    const heard = vi.fn()
    render(
      <div onKeyDown={(event) => event.key === 'Escape' && heard()}>
        <ContextMeter total={200_000} parts={PARTS} />
      </div>,
    )
    screen.getByRole('button', { name: /^Tools/ }).focus()
    await user.keyboard('{Escape}')
    expect(heard).toHaveBeenCalledOnce()
  })

  it('says it in French', () => {
    const { container } = render(
      <IoitiProvider locale="fr-FR" messages={fr}>
        <ContextMeter total={200_000} used={160_000} parts={[{ label: 'La conversation', value: 160_000 }]} />
      </IoitiProvider>,
    )
    expect(headline(container).map(plain)).toEqual(['160 k sur 200 k', '80 % Se remplit · 40 k libres'])
    expect(screen.getByRole('meter', { name: 'Fenêtre de contexte' })).toBeInTheDocument()
    expect(screen.getByRole('toolbar', { name: 'Ce que la fenêtre contient' })).toBeInTheDocument()
  })

  it('holds to axe, a part pressed', async () => {
    const user = userEvent.setup()
    const { container } = render(<ContextMeter total={200_000} parts={PARTS} model="Opus 5.5" action={<button type="button">Compact</button>} />)
    await user.click(screen.getByRole('button', { name: /^Tools/ }))
    await expectAccessible(container)
  })
})
