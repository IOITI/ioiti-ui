import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { blocksInSight, findInLog, logLevel, matchParts, splitLog } from '../lib/log.js'
import { fr } from '../locales/fr.js'
import { IoitiProvider } from './IoitiProvider.js'
import { LogViewer } from './LogViewer.js'

const lineNumbers = (container: HTMLElement) => [...container.querySelectorAll('[data-line]')].map((line) => Number(line.getAttribute('data-line')))

afterEach(() => vi.restoreAllMocks())

describe('what LogViewer reads in a log', () => {
  it('tells errors, warnings and information apart', () => {
    expect(logLevel('2026-11-04 12:00:01 ERROR upload failed')).toBe('error')
    expect(logLevel('Traceback (most recent call last):')).toBe('error')
    expect(logLevel('error: no such file')).toBe('error')
    expect(logLevel('WARNING: rule 42 is deprecated')).toBe('warning')
    expect(logLevel('INFO  loaded 4133 rules')).toBe('info')
    expect(logLevel('loaded 4133 rules, no errors here')).toBeNull()
  })

  it('cuts a text into lines, a last line break ending the last line', () => {
    expect(splitLog('a\r\nb\n')).toEqual(['a', 'b'])
    expect(splitLog('')).toEqual([])
  })

  it('finds the lines a search asks for, whatever their case, and the parts that match', () => {
    expect(findInLog(['Build sandbox', 'deploy', 'BUILD prod'], 'build')).toEqual([0, 2])
    expect(matchParts('a Build b build', 'build')).toEqual([
      { text: 'a ', match: false },
      { text: 'Build', match: true },
      { text: ' b ', match: false },
      { text: 'build', match: true },
    ])
  })

  it('draws the blocks in sight, one more on each side, and the space of the others', () => {
    const height = () => 2000
    expect(blocksInSight(10, height, 0, 600)).toEqual({ first: 0, last: 1, before: 0, after: 16000 })
    expect(blocksInSight(10, height, 9000, 600)).toEqual({ first: 3, last: 5, before: 6000, after: 8000 })
  })
})

describe('LogViewer', () => {
  it('shows numbered lines under its name, errors and warnings in their tones', () => {
    const { container } = render(<LogViewer label="Build log" lines={['start', 'WARN slow', 'ERROR failed']} />)
    expect(screen.getByRole('log', { name: 'Build log' })).toBeInTheDocument()
    expect(lineNumbers(container)).toEqual([1, 2, 3])
    expect(screen.getByText('ERROR failed')).toHaveClass('text-(--negative)')
    expect(screen.getByText('WARN slow')).toHaveClass('text-(--warning)')
    expect(screen.getByText('start')).not.toHaveClass('text-(--negative)')
  })

  it('keeps the last lines only, and says how many were dropped', () => {
    const lines = Array.from({ length: 30 }, (_, index) => `line ${index + 1}`)
    const { container } = render(<LogViewer label="Build log" lines={lines} maxLines={10} droppedLines={5} />)
    expect(screen.getByText('25 earlier lines dropped')).toBeInTheDocument()
    expect(lineNumbers(container)[0]).toBe(26)
    expect(screen.getByText('line 30')).toBeInTheDocument()
    expect(screen.queryByText('line 20')).not.toBeInTheDocument()
  })

  it('draws only the lines in sight of a long log', () => {
    const lines = Array.from({ length: 100_000 }, (_, index) => `line ${index + 1}`)
    const { container } = render(<LogViewer label="Build log" lines={lines} maxLines={200_000} follow={false} />)
    const drawn = lineNumbers(container)
    expect(drawn[0]).toBe(1)
    expect(drawn.length).toBeLessThan(1000)
  })

  it('goes from one line found to the next, and brings it into sight', async () => {
    const user = userEvent.setup()
    const lines = Array.from({ length: 50_000 }, (_, index) => (index === 42_000 || index === 49_000 ? `deploy ${index + 1}` : `step ${index + 1}`))
    const { container } = render(<LogViewer label="Build log" lines={lines} follow={false} />)
    await user.type(screen.getByRole('textbox', { name: 'Search Build log' }), 'deploy')
    expect(screen.getByRole('status')).toHaveTextContent('1 of 2')
    expect(lineNumbers(container)).toContain(42_001)
    expect(screen.getByText('deploy', { selector: 'mark' })).toBeInTheDocument()
    await user.keyboard('{Enter}')
    expect(screen.getByRole('status')).toHaveTextContent('2 of 2')
    expect(lineNumbers(container)).toContain(49_001)
    await user.click(screen.getByRole('button', { name: 'Next match' }))
    expect(screen.getByRole('status')).toHaveTextContent('1 of 2')
    await user.clear(screen.getByRole('textbox', { name: 'Search Build log' }))
    await user.type(screen.getByRole('textbox', { name: 'Search Build log' }), 'nowhere')
    expect(screen.getByRole('status')).toHaveTextContent('No match')
    expect(screen.getByRole('button', { name: 'Next match' })).toBeDisabled()
  })

  it('stops following when the reader scrolls up, and jumps to the end when asked', async () => {
    const user = userEvent.setup()
    render(<LogViewer label="Build log" lines={['a', 'b', 'c']} />)
    const log = screen.getByRole('log')
    Object.defineProperty(log, 'scrollHeight', { configurable: true, value: 2000 })
    Object.defineProperty(log, 'clientHeight', { configurable: true, value: 400 })
    expect(screen.queryByRole('button', { name: 'Jump to the end' })).not.toBeInTheDocument()
    log.scrollTop = 100
    fireEvent.scroll(log)
    await user.click(screen.getByRole('button', { name: 'Jump to the end' }))
    // It glides there.
    await waitFor(() => expect(log.scrollTop).toBe(2000))
    expect(screen.queryByRole('button', { name: 'Jump to the end' })).not.toBeInTheDocument()
  })

  it('is a stop of the keyboard while its lines scroll, still a log of its name; none while they fit', () => {
    const { unmount } = render(<LogViewer label="Build log" lines={['start', 'done']} />)
    // jsdom lays nothing out: two lines fit.
    expect(screen.getByRole('log', { name: 'Build log' })).not.toHaveAttribute('tabindex')
    unmount()

    // Taller than the view: Tab reaches the lines, whose keys scroll them.
    const tall = (size: number) =>
      function (this: Element) {
        return this.getAttribute('role') === 'log' ? size : 0
      }
    vi.spyOn(Element.prototype, 'scrollHeight', 'get').mockImplementation(tall(2000))
    vi.spyOn(Element.prototype, 'clientHeight', 'get').mockImplementation(tall(384))
    render(<LogViewer label="Build log" lines={Array.from({ length: 100 }, (_, index) => `line ${index + 1}`)} />)
    const log = screen.getByRole('log', { name: 'Build log' })
    expect(log).toHaveAttribute('tabindex', '0')
    // A log still, not a region over it.
    expect(log).toHaveAttribute('role', 'log')
  })

  it('wraps long lines when asked, and says it does', async () => {
    const user = userEvent.setup()
    render(<LogViewer label="Build log" lines={['a long line']} />)
    const toggle = screen.getByRole('button', { name: 'Wrap long lines' })
    expect(toggle).toHaveAttribute('aria-pressed', 'false')
    await user.click(toggle)
    expect(toggle).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByText('a long line')).toHaveClass('whitespace-pre-wrap')
  })

  it('downloads what it shows as a text file', async () => {
    const user = userEvent.setup()
    const made: Blob[] = []
    URL.createObjectURL = vi.fn((blob: Blob) => {
      made.push(blob)
      return 'blob:log'
    })
    URL.revokeObjectURL = vi.fn()
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
    render(<LogViewer label="Build log" text={'one\ntwo\n'} downloadName="build.log" />)
    await user.click(screen.getByRole('button', { name: 'Download the log' }))
    expect(click).toHaveBeenCalled()
    expect(await made[0].text()).toBe('one\ntwo\n')
  })

  it('says when nothing is logged yet, and keeps up with lines appended', () => {
    const { rerender, container } = render(<LogViewer label="Build log" lines={[]} />)
    expect(screen.getByText('Nothing logged yet.')).toBeInTheDocument()
    act(() => rerender(<LogViewer label="Build log" lines={['first']} />))
    act(() => rerender(<LogViewer label="Build log" lines={['first', 'second']} />))
    expect(lineNumbers(container)).toEqual([1, 2])
  })
})

describe('LogViewer in a language', () => {
  it('says its words in the language given, its counts agreeing with them', async () => {
    const user = userEvent.setup()
    const lines = Array.from({ length: 30 }, (_, index) => (index === 27 || index === 29 ? `deploy ${index + 1}` : `step ${index + 1}`))
    const { rerender } = render(
      <IoitiProvider locale="fr-FR" messages={fr}>
        <LogViewer label="Journal de compilation" lines={lines} maxLines={10} droppedLines={1_000} follow={false} />
      </IoitiProvider>,
    )
    expect(screen.getByText('1 020 lignes précédentes retirées').textContent).toBe('1\u202f020 lignes précédentes retirées')
    const search = screen.getByRole('textbox', { name: 'Rechercher dans Journal de compilation' })
    expect(search).toHaveAttribute('placeholder', 'Rechercher')
    await user.type(search, 'deploy')
    expect(screen.getByRole('status')).toHaveTextContent('1 sur 2')
    expect(screen.getByRole('button', { name: 'Résultat suivant' })).toBeEnabled()
    expect(screen.getByRole('button', { name: 'Résultat précédent' })).toBeEnabled()
    expect(screen.getByRole('button', { name: 'Retour automatique à la ligne' })).toHaveAttribute('aria-pressed', 'false')
    expect(screen.getByRole('button', { name: 'Télécharger le journal' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Aller à la fin' })).toBeInTheDocument()
    await user.clear(search)
    await user.type(search, 'nulle part')
    expect(screen.getByRole('status')).toHaveTextContent('Aucun résultat')

    rerender(
      <IoitiProvider locale="fr-FR" messages={fr}>
        <LogViewer label="Journal de compilation" lines={lines.slice(0, 11)} maxLines={10} />
      </IoitiProvider>,
    )
    expect(screen.getByText('1 ligne précédente retirée')).toBeInTheDocument()

    rerender(
      <IoitiProvider locale="fr-FR" messages={fr}>
        <LogViewer label="Journal de compilation" lines={[]} />
      </IoitiProvider>,
    )
    expect(screen.getByText('Rien n’a encore été journalisé.')).toBeInTheDocument()
  })

  it('says its hints in the language given, its keys named in it', async () => {
    const user = userEvent.setup()
    render(
      <IoitiProvider locale="fr-FR" messages={fr}>
        <LogViewer label="Journal" lines={['a long line']} downloadName="build.log" />
      </IoitiProvider>,
    )
    await user.hover(screen.getByRole('button', { name: 'Télécharger le journal' }))
    expect(await screen.findByRole('tooltip', { hidden: true })).toHaveTextContent('Télécharger sous le nom build.log')
    await user.unhover(screen.getByRole('button', { name: 'Télécharger le journal' }))

    await user.type(screen.getByRole('textbox', { name: 'Rechercher dans Journal' }), 'long')
    await user.hover(screen.getByRole('button', { name: 'Résultat précédent' }))
    // Its description, and the hint, there at once after the one before it.
    expect(await screen.findAllByText('Résultat précédent (Maj+Entrée)')).not.toHaveLength(0)
    await user.hover(screen.getByRole('button', { name: 'Résultat suivant' }))
    expect(await screen.findAllByText('Résultat suivant (Entrée)')).not.toHaveLength(0)
  })

  it('takes an application\'s own words over English\'s, the others English still', async () => {
    const user = userEvent.setup()
    render(
      <IoitiProvider messages={{ log: { noMatch: 'Nothing found', dropped: (count: number) => `${count} older lines not shown` } }}>
        <LogViewer label="Build log" lines={['a', 'b', 'c']} maxLines={2} />
      </IoitiProvider>,
    )
    expect(screen.getByText('1 older lines not shown')).toBeInTheDocument()
    await user.type(screen.getByRole('textbox', { name: 'Search Build log' }), 'nowhere')
    expect(screen.getByRole('status')).toHaveTextContent('Nothing found')
  })

  it('says one line dropped in English, and counts more as English writes numbers', () => {
    const { rerender } = render(<LogViewer label="Build log" lines={['a', 'b']} maxLines={1} />)
    expect(screen.getByText('1 earlier line dropped')).toBeInTheDocument()
    rerender(<LogViewer label="Build log" lines={['a', 'b']} maxLines={1} droppedLines={1_499} />)
    expect(screen.getByText('1,500 earlier lines dropped')).toBeInTheDocument()
  })
})
