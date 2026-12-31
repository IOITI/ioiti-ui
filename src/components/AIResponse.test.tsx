import { act, fireEvent, render, screen, within } from '@testing-library/react'
import type { AnchorHTMLAttributes, ReactNode } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { fr } from '../locales/fr.js'
import { fakeAnimations } from '../test/animations.js'
import { safeHref } from '../lib/links.js'
import { IoitiProvider } from './IoitiProvider.js'
import { LinkProvider } from './LinkProvider.js'
import {
  AIResponse,
  AIResponseActions,
  AIResponseContent,
  AIResponseHeader,
  AIResponseSources,
  AIResponseThinking,
  AIResponseToolsSummary,
} from './ui/ai-response.js'

/** The application's link, as a router's would be: it says it drew the link. */
function AppLink(props: AnchorHTMLAttributes<HTMLAnchorElement>) {
  return <a data-app-link="" {...props} />
}

const ANSWER = `## The verdict

It can be **believed**: 42 trades on 21 days, see [the run](/runs/42) and [the docs](https://example.com/guide).

| Figure | Value |
| --- | --- |
| Trades | 42 |

- one
- two \`code\`

\`\`\`json
{"trades": 42}
\`\`\``

describe('safeHref', () => {
  it('lets through web and mail addresses, and same-site ones as written', () => {
    expect(safeHref('https://example.com/a?b=1')).toBe('https://example.com/a?b=1')
    expect(safeHref('mailto:someone@example.com')).toBe('mailto:someone@example.com')
    expect(safeHref('/runs/42')).toBe('/runs/42')
    expect(safeHref('#part')).toBe('#part')
  })

  it('refuses scripts, data, obfuscated schemes and addresses that carry credentials', () => {
    for (const address of ['javascript:alert(1)', 'JaVaScRiPt:alert(1)', 'java\tscript:alert(1)', ' javascript:alert(1)',
      'data:text/html,<b>x</b>', 'vbscript:x', 'file:///etc/passwd', 'https://trusted.com@evil.example/', '', null]) {
      expect(safeHref(address)).toBeNull()
    }
  })
})

describe('AIResponse', () => {
  it('draws markdown: headings, a table in its own frame, lists, inline code and a fence in the code block', () => {
    render(<AIResponse content={ANSWER} modelName="Claude Opus 5.5" />)

    expect(screen.getByRole('heading', { name: 'The verdict' })).toBeInTheDocument()
    expect(screen.getByText('believed').tagName).toBe('STRONG')
    expect(screen.getByRole('table').parentElement).toHaveClass('relative', 'overflow-x-auto')
    expect(screen.getAllByRole('listitem')).toHaveLength(2)
    expect(screen.getByText('code').tagName).toBe('CODE')
    expect(screen.getByText('json')).toBeInTheDocument()
    expect(screen.getByText('Claude Opus 5.5')).toBeInTheDocument()
  })

  it("draws a same-site link with the application's link, and an outside one in a new tab", () => {
    render(
      <LinkProvider component={AppLink}>
        <AIResponse content={ANSWER} />
      </LinkProvider>,
    )

    const run = screen.getByRole('link', { name: 'the run' })
    expect(run).toHaveAttribute('href', '/runs/42')
    expect(run).toHaveAttribute('data-app-link')
    expect(run).not.toHaveAttribute('target')
    const docs = screen.getByRole('link', { name: 'the docs' })
    expect(docs).toHaveAttribute('target', '_blank')
    expect(docs.getAttribute('rel')).toContain('noopener')
    expect(docs).not.toHaveAttribute('data-app-link')
  })

  it('never makes a link of a dangerous address', () => {
    render(<AIResponse content="Click [here](javascript:alert(1)) now" />)

    expect(screen.queryByRole('link')).toBeNull()
    expect(screen.getByText('here')).toBeInTheDocument()
  })

  it('renders a stream as it comes: an unclosed fence, a caret, and busy while it streams', () => {
    const { container } = render(<AIResponse status="streaming" content={'Reading it.\n\n```ts\nconst a = 1'} />)

    expect(screen.getByRole('article', { name: 'AI response' })).toHaveAttribute('aria-busy', 'true')
    expect(screen.getByText('const')).toBeInTheDocument()
    expect(container.querySelector('[data-caret]')).not.toBeNull()
    expect(screen.getByText('Streaming')).toBeInTheDocument()
  })

  it('is one text all along as it streams, where nothing is animated', () => {
    const { container, rerender } = render(<AIResponse content="Twelve orders" status="streaming" />)
    rerender(<AIResponse content="Twelve orders were late" status="streaming" />)
    expect(screen.getByText('Twelve orders were late')).toBeInTheDocument()
    expect(container.querySelector('p span:not([data-caret])')).toBeNull()
  })

  describe('in a browser', () => {
    fakeAnimations(null)
    beforeEach(() => void vi.useFakeTimers())
    afterEach(() => void vi.useRealTimers())
    const words = (container: HTMLElement) => [...container.querySelectorAll('p span[class*="starting:opacity-0"], li span[class*="starting:opacity-0"]')]
    const texts = (container: HTMLElement) => words(container).map((word) => word.textContent)

    it('fades in each word that comes, then has it in one text with the rest', () => {
      const { container, rerender } = render(<AIResponse content="It was **held** by a" status="streaming" />)
      // Its first words come with their paragraph.
      expect(texts(container)).toEqual([])
      rerender(<AIResponse content="It was **held** by a ha" status="streaming" />)
      expect(texts(container)).toEqual([' ', 'ha'])
      const ha = words(container)[1]
      rerender(<AIResponse content="It was **held** by a halt of" status="streaming" />)
      // A word that grows is the same one: it does not begin again.
      expect(texts(container)).toEqual([' ', 'halt ', 'of'])
      expect(words(container)[1]).toBe(ha)
      // Its last words fade in too, the answer finished.
      rerender(<AIResponse content="It was **held** by a halt of trading." status="complete" />)
      expect(texts(container).at(-1)).toBe('trading.')
      expect(screen.getByText('held').parentElement).toHaveTextContent('It was held by a halt of trading.')
      act(() => vi.advanceTimersByTime(250))
      act(() => vi.advanceTimersByTime(250))
      expect(texts(container)).toEqual([])
      expect(screen.getByText('held').parentElement).toHaveTextContent('It was held by a halt of trading.')
    })

    it('holds in words only what came last, however fast it is written', () => {
      const text = (count: number) => Array.from({ length: count }, (_, index) => `word${index}`).join(' ')
      const { container, rerender } = render(<AIResponse content={text(1)} status="streaming" />)
      for (let count = 2; count <= 60; count++) {
        rerender(<AIResponse content={text(count)} status="streaming" />)
        act(() => vi.advanceTimersByTime(20))
      }
      expect(words(container).length).toBeGreaterThan(0)
      expect(words(container).length).toBeLessThan(25)
    })

    it('fades in the words of an answer written again in the place of another', () => {
      const { container, rerender } = render(<AIResponse content="It was held by a halt of trading." status="complete" />)
      rerender(<AIResponse content="Twelve" status="streaming" />)
      rerender(<AIResponse content="Twelve orders" status="streaming" />)
      expect(texts(container)).toEqual([' ', 'orders'])
    })

    it('fades in an item that comes to a list from its first word, not those that came with it', () => {
      const { container, rerender } = render(<AIResponse content={'- one'} status="streaming" />)
      expect(texts(container)).toEqual([])
      rerender(<AIResponse content={'- one\n- two of them'} status="streaming" />)
      expect(texts(container)).toEqual(['two ', 'of ', 'them'])
    })
  })

  it('says an error with a way to try again, and a stop', () => {
    const again = vi.fn()
    const { rerender } = render(<AIResponse status="error" content="The API was out of reach." onRegenerate={again} />)

    const alert = screen.getByRole('alert')
    expect(within(alert).getByText('The API was out of reach.')).toBeInTheDocument()
    fireEvent.click(within(alert).getByRole('button', { name: 'Try again' }))
    expect(again).toHaveBeenCalledOnce()

    rerender(<AIResponse status="cancelled" content="Half an answer" />)
    expect(screen.getByText('Stopped')).toBeInTheDocument()
  })

  it('copies, regenerates only once done, and keeps the feedback pressed', () => {
    const regenerate = vi.fn()
    const feedback = vi.fn()
    const { rerender } = render(<AIResponse content="Done." status="streaming" onRegenerate={regenerate} onFeedback={feedback} />)
    expect(screen.getByRole('button', { name: 'Regenerate response' })).toBeDisabled()

    rerender(<AIResponse content="Done." onRegenerate={regenerate} onFeedback={feedback} feedback="like" />)
    expect(screen.getByRole('button', { name: 'Good response' })).toHaveAttribute('aria-pressed', 'true')
    fireEvent.click(screen.getByRole('button', { name: 'Poor response' }))
    expect(feedback).toHaveBeenCalledWith('dislike')
    expect(screen.getByRole('button', { name: 'Poor response' })).toHaveAttribute('aria-pressed', 'true')
    fireEvent.click(screen.getByRole('button', { name: 'Regenerate response' }))
    expect(regenerate).toHaveBeenCalledOnce()
    expect(screen.getByRole('button', { name: 'Copy response' })).toBeInTheDocument()
  })

  it('shows no feedback without somewhere to send it, and no badge without a model', () => {
    render(<AIResponse content="Done." />)

    expect(screen.queryByRole('button', { name: 'Good response' })).toBeNull()
    expect(screen.getByText('Assistant').nextElementSibling).toBeNull()
  })

  it('lists its sources: a same-site one is the application link, an outside one opens a new tab', () => {
    render(
      <LinkProvider component={AppLink}>
        <AIResponse content="Done." sources={[
          { id: 1, title: 'Run 42', url: '/runs/42', snippet: '42 trades' },
          { id: 2, title: 'Guide', url: 'https://example.com/guide' },
          { id: 3, title: 'Blocked', url: 'javascript:alert(1)' },
        ]} />
      </LinkProvider>,
    )

    fireEvent.click(screen.getByRole('button', { name: /Sources/ }))
    expect(screen.getByRole('link', { name: /Run 42/ })).toHaveAttribute('data-app-link')
    expect(screen.getByRole('link', { name: /Guide/ })).toHaveAttribute('target', '_blank')
    expect(screen.queryByRole('link', { name: /Blocked/ })).toBeNull()
  })

  it('can be composed of its parts', () => {
    render(
      <AIResponse content="Only the text.">
        <AIResponseContent />
      </AIResponse>,
    )
    expect(screen.getByText('Only the text.')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Copy response' })).toBeNull()
  })
})

describe('AIResponseThinking', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('says what it does and for how long in place of a skeleton, the word said once, and nothing to copy yet', () => {
    vi.useFakeTimers({ now: Date.parse('2026-10-30T15:40:00Z') })
    render(
      <AIResponse status="generating" thinking={{ label: 'Waiting for 3 runs', since: '2026-10-30T15:33:48Z',
        lines: ['r1: done', 'r2: signals, 288 of 356'] }} />,
    )

    // Only what it does is read out as it changes.
    expect(screen.getByText('Waiting for 3 runs').closest('[role="status"]')).toHaveTextContent(/^Waiting for 3 runs$/)
    expect(screen.getByText('6 min 12 s')).toBeInTheDocument()
    expect(screen.getByText('r1: done')).toBeInTheDocument()
    expect(screen.queryByText('Thinking')).toBeNull()
    expect(screen.queryByRole('status', { name: 'Generating response' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Copy response' })).toBeNull()

    act(() => {
      vi.advanceTimersByTime(60_000)
    })
    expect(screen.getByText('7 min 12 s')).toBeInTheDocument()
  })

  it('says for how long in the locale given, in its words or the application\'s', () => {
    vi.useFakeTimers({ now: Date.parse('2026-10-30T16:40:00Z') })
    const { unmount } = render(
      <IoitiProvider locale="fr-FR" messages={fr}>
        <AIResponseThinking label="Réflexion" since="2026-10-30T15:33:48Z" />
      </IoitiProvider>,
    )
    expect(screen.getByText('1 h 06 min')).toBeInTheDocument()
    unmount()

    render(
      <IoitiProvider messages={{ format: { minutes: 'mins' } }}>
        <AIResponseThinking label="Thinking" since="2026-10-30T16:33:48Z" />
      </IoitiProvider>,
    )
    expect(screen.getByText('6 mins 12 s')).toBeInTheDocument()
  })

  it('keeps its skeleton and its word without anything said of what it does', () => {
    render(<AIResponse status="generating" />)

    expect(screen.getByRole('status', { name: 'Generating response' })).toBeInTheDocument()
    expect(screen.getByText('Thinking')).toBeInTheDocument()
  })

  it('turns its lines, holds them while the pointer is on them, and keeps a line that grows in its place', () => {
    vi.useFakeTimers()
    const { rerender } = render(<AIResponseThinking label="Thinking" lines={['One.', 'Two.', 'Three.']} interval={4} />)
    expect(screen.getByText('One.')).toBeInTheDocument()

    act(() => {
      vi.advanceTimersByTime(4_000)
    })
    expect(screen.getByText('Two.')).toBeInTheDocument()

    fireEvent.pointerEnter(screen.getByText('Two.').parentElement!)
    act(() => {
      vi.advanceTimersByTime(12_000)
    })
    expect(screen.queryByText('Three.')).toBeNull()

    // Rewritten as it streams, the line shown stays in its place.
    rerender(<AIResponseThinking label="Thinking" lines={['One.', 'Two, and more.', 'Three.']} interval={4} />)
    expect(screen.getByText('Two, and more.')).toBeInTheDocument()

    fireEvent.pointerLeave(screen.getByText('Two, and more.').parentElement!)
    act(() => {
      vi.advanceTimersByTime(4_000)
    })
    expect(screen.getByText('Three.')).toBeInTheDocument()
  })

  it('says a single line without turning it, and none without lines', () => {
    vi.useFakeTimers()
    const { container, rerender } = render(<AIResponseThinking label="Thinking" lines={['Only this.']} />)
    act(() => {
      vi.advanceTimersByTime(20_000)
    })
    expect(screen.getByText('Only this.')).toBeInTheDocument()

    rerender(<AIResponseThinking label="Thinking" />)
    expect(container.querySelector('p')).toBeNull()
  })
})


describe('AIResponse in a language', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  const french = (node: ReactNode) => (
    <IoitiProvider locale="fr-FR" messages={fr}>
      {node}
    </IoitiProvider>
  )

  it('says its words in the language given: its name, its header, its table, its code, its sources, its tools, its buttons', () => {
    // jsdom lays nothing out: the table made wider than its frame, so that it scrolls and is named.
    vi.spyOn(Element.prototype, 'scrollWidth', 'get').mockImplementation(function (this: Element) {
      return this.querySelector(':scope > table') ? 900 : 0
    })
    render(
      french(
        <AIResponse
          status="cancelled"
          content={'| Chiffre | Valeur |\n| --- | --- |\n| Ordres | 42 |\n\n```\nbrut\n```'}
          sources={[{ id: 1, title: 'L’équipe', url: 'mailto:equipe@example.com' }]}
          onRegenerate={() => {}}
          onFeedback={() => {}}
        >
          <AIResponseHeader />
          <AIResponseContent />
          <AIResponseSources />
          <AIResponseToolsSummary toolCount={1} tools={[{ name: 'search_runs', status: 'error' }]} />
          <AIResponseActions />
        </AIResponse>,
      ),
    )

    expect(screen.getByRole('article', { name: 'Réponse de l’IA' })).toBeInTheDocument()
    expect(screen.getByText('Assistant')).toBeInTheDocument()
    expect(screen.getByText('Interrompue')).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Tableau' })).toContainElement(screen.getByRole('table'))
    // A fence that names no language is said to be text, in the language.
    expect(screen.getByText('texte')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Copier la réponse' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Régénérer la réponse' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Bonne réponse' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Mauvaise réponse' })).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /Sources/ }))
    expect(screen.getByRole('link', { name: /L’équipe/ })).toHaveTextContent('e-mail')
    fireEvent.click(screen.getByRole('button', { name: '1 outil utilisé' }))
    expect(screen.getByText('search_runs').nextElementSibling).toHaveTextContent('erreur')
  })

  it('says what it does, that it failed and that it waits, in the language given', () => {
    const { rerender } = render(french(<AIResponse status="generating" />))
    expect(screen.getByRole('status', { name: 'Génération de la réponse' })).toBeInTheDocument()
    expect(screen.getByText('Réflexion en cours')).toBeInTheDocument()

    rerender(french(<AIResponse status="streaming" content="Je lis" />))
    expect(screen.getByText('Rédaction en cours')).toBeInTheDocument()

    rerender(french(<AIResponse status="error" onRegenerate={() => {}} />))
    expect(screen.getByText('Impossible de terminer cette réponse')).toBeInTheDocument()
    expect(screen.getByText('La connexion a été interrompue ou le modèle a mis trop de temps à répondre.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Réessayer' })).toBeInTheDocument()

    rerender(french(<AIResponse content="" />))
    expect(screen.getByText('Prêt quand vous l’êtes.')).toBeInTheDocument()
  })

  it("counts its tools as English counts them, and takes an application's own words over English's", () => {
    const { unmount } = render(
      <AIResponse content="Done.">
        <AIResponseToolsSummary toolCount={1} />
        <AIResponseToolsSummary toolCount={1234} />
      </AIResponse>,
    )
    expect(screen.getByRole('button', { name: 'Used 1 tool' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Used 1,234 tools' })).toBeInTheDocument()
    unmount()

    render(
      <IoitiProvider messages={{ ai: { assistant: 'Copilot', copyResponse: 'Copy the answer' } }}>
        <AIResponse content="Done." />
      </IoitiProvider>,
    )
    expect(screen.getByText('Copilot')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Copy the answer' })).toBeInTheDocument()
    expect(screen.getByRole('article', { name: 'AI response' })).toBeInTheDocument()
  })
})
