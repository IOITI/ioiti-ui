import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { AnchorHTMLAttributes } from 'react'
import { describe, expect, it } from 'vitest'

import { expectAccessible } from '../../test/a11y.js'
import { fr } from '../locales/fr.js'
import { IoitiProvider } from './IoitiProvider.js'
import { LinkProvider } from './LinkProvider.js'
import { InlineMarkdown, Markdown } from './Markdown.js'
import { Panel } from './Panel.js'

/** The application's link, as a router's would be: it says it drew the link. */
function AppLink(props: AnchorHTMLAttributes<HTMLAnchorElement>) {
  return <a data-app-link="" {...props} />
}

const lines = (...text: string[]) => text.join('\n')

const GUIDE = lines(
  '## Install',
  '',
  'It takes **a server**, see [what you need](need.md#server) and [the site](https://example.com/).',
  '',
  '1. Get the files:',
  '',
  '   ```bash',
  '   curl -O example.com/app.zip',
  '   ```',
  '2. Start it.',
  '',
  '### Ports',
  '',
  '| Port | For | Calls |',
  '| --- | --- | --: |',
  '| `443` | The pages | 12 |',
  '',
  '> [!WARNING]',
  '> Keep `8080` closed.',
  '',
  '![The first page](first.webp "Once it is started")',
)

describe('Markdown', () => {
  it('draws a document in the design’s components, its headings under the title of what holds them', async () => {
    const { container } = render(
      <Panel title="Guide">
        <Markdown content={GUIDE} />
      </Panel>,
    )
    expect(screen.getByRole('heading', { name: 'Install', level: 3 })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Ports', level: 4 })).toBeInTheDocument()

    const steps = screen.getByRole('list')
    expect(within(steps).getAllByRole('listitem')).toHaveLength(2)
    // The command is in its step.
    expect(within(within(steps).getAllByRole('listitem')[0]).getByText(/app\.zip/)).toBeInTheDocument()

    const table = screen.getByRole('table', { name: 'Ports' })
    expect(within(table).getAllByRole('columnheader').map((cell) => cell.textContent)).toEqual(['Port', 'For', 'Calls'])
    expect(within(table).getByRole('cell', { name: '12' })).toHaveClass('text-right')

    expect(screen.getByRole('note', { name: 'Warning' })).toHaveTextContent('WarningKeep 8080 closed.')
    const picture = screen.getByRole('img', { name: 'The first page' })
    expect(picture).toHaveAttribute('src', 'first.webp')
    expect(picture.closest('figure')).toHaveTextContent('Once it is started')
    await expectAccessible(container)
  })

  it('starts at the page’s own level outside of a part, whatever level the document starts at', () => {
    render(<Markdown content={lines('### Why', '##### More')} />)
    expect(screen.getByRole('heading', { name: 'Why', level: 2 })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'More', level: 4 })).toBeInTheDocument()
  })

  it('makes each heading a place a link leads to, where it is asked', async () => {
    const { container, rerender } = render(<Markdown content={GUIDE} />)
    expect(screen.getByRole('heading', { name: 'Ports' })).not.toHaveAttribute('id')

    rerender(<Markdown content={GUIDE} anchors />)
    const heading = screen.getByRole('heading', { name: 'Ports' })
    expect(heading).toHaveAttribute('id', 'ports')
    expect(within(heading).getByRole('link', { name: 'Ports' })).toHaveAttribute('href', '#ports')
    await expectAccessible(container)
  })

  it('leads to the application’s pages through its router, to another site in another tab', () => {
    render(
      <LinkProvider component={AppLink}>
        <Markdown content={GUIDE} resolveLink={(href) => href.replace(/^need\.md/, '/docs/need')} />
      </LinkProvider>,
    )
    const inside = screen.getByRole('link', { name: 'what you need' })
    expect(inside).toHaveAttribute('href', '/docs/need#server')
    expect(inside).toHaveAttribute('data-app-link')
    expect(inside).not.toHaveAttribute('target')

    const outside = screen.getByRole('link', { name: 'the site' })
    expect(outside).toHaveAttribute('href', 'https://example.com/')
    expect(outside).not.toHaveAttribute('data-app-link')
    expect(outside).toHaveAttribute('target', '_blank')
    expect(outside).toHaveAttribute('rel', 'noopener noreferrer')
  })

  it('lets a long name of code take two lines after one of its marks, never in the middle of a word', () => {
    const { container } = render(
      <Markdown content={'`trade.config.position_management.performance_thresholds`, `stop_overshoot_percent`, `max_account_funds_to_use_percentage`'} />,
    )
    const names = [...container.querySelectorAll('code')]
    // Its words are the same, for who reads them, copies them or looks for them.
    expect(names.map((name) => name.textContent)).toEqual([
      'trade.config.position_management.performance_thresholds', 'stop_overshoot_percent', 'max_account_funds_to_use_percentage',
    ])
    expect(names.map((name) => name.innerHTML.split('<wbr>'))).toEqual([
      ['trade.config.', 'position_', 'management.', 'performance_', 'thresholds'],
      ['stop_overshoot_percent'],
      ['max_account_', 'funds_', 'to_', 'use_', 'percentage'],
    ])
  })

  it('makes no link of an address that could run a script, nor an element of its HTML', () => {
    const { container } = render(<Markdown content={'[Press](javascript:alert(1)) or [here](javascript:void) <img src=x onerror=alert(1)>'} />)
    expect(screen.queryByRole('link')).toBeNull()
    expect(container.querySelector('img')).toBeNull()
    expect(container).toHaveTextContent('or here <img src=x onerror=alert(1)>')
  })

  it('draws a picture as the application serves it, one for each theme, its room kept', () => {
    render(
      <Markdown
        content={GUIDE}
        resolvePicture={(src) => ({ src: `/pictures/${src}`, dark: `/pictures/dark-${src}`, width: 1600, height: 900 })}
      />,
    )
    const pictures = screen.getAllByRole('img', { name: 'The first page' })
    expect(pictures.map((picture) => picture.getAttribute('src'))).toEqual(['/pictures/first.webp', '/pictures/dark-first.webp'])
    expect(pictures[0]).toHaveClass('dark:hidden')
    expect(pictures[1]).toHaveClass('hidden', 'dark:block')
    for (const picture of pictures) {
      expect(picture).toHaveAttribute('width', '1600')
      expect(picture).toHaveAttribute('height', '900')
      expect(picture).toHaveAttribute('loading', 'lazy')
    }
  })

  it('opens a picture large on a press, at its own size at least, and gives the focus back', async () => {
    const user = userEvent.setup()
    render(<Markdown content={GUIDE} resolvePicture={(src) => ({ src, dark: `dark-${src}`, width: 800, height: 400 })} />)
    const press = screen.getByRole('button', { name: 'Enlarge The first page' })
    press.focus()
    await user.keyboard('{Enter}')
    const large = await screen.findByRole('dialog', { name: 'The first page' })
    const [light, dark] = within(large).getAllByRole('img', { name: 'The first page' })
    expect(light).toHaveAttribute('src', 'first.webp')
    expect(dark).toHaveAttribute('src', 'dark-first.webp')
    // On a phone, wider than the window: its words are read as they are, scrolled.
    expect(light.style.width).toMatch(/^max\(800px, min\(100%, 1600px/)
    await expectAccessible(large)

    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    expect(press).toHaveFocus()
  })

  it('names what it opens in the language of the application, a picture without words too', async () => {
    const user = userEvent.setup()
    render(
      <IoitiProvider locale="fr" messages={fr}>
        <Markdown content="![](page.webp)" />
      </IoitiProvider>,
    )
    await user.click(screen.getByRole('button', { name: 'Agrandir' }))
    expect(await screen.findByRole('dialog', { name: 'Image' })).toBeInTheDocument()
  })

  it('says what a callout is in the language of the application', () => {
    render(
      <IoitiProvider locale="fr" messages={fr}>
        <Markdown content={lines('> [!CAUTION]', '> Rien ne revient.', '', '> [!TIP]', '> Un essai.')} />
      </IoitiProvider>,
    )
    expect(screen.getByRole('note', { name: 'Danger' })).toHaveTextContent('Rien ne revient.')
    expect(screen.getByRole('note', { name: 'Astuce' })).toHaveTextContent('Un essai.')
  })

  it('numbers its steps from where the document does', () => {
    render(<Markdown content={lines('4. fourth', '5. fifth')} />)
    expect(screen.getByRole('list')).toHaveAttribute('start', '4')
  })
})

describe('InlineMarkdown', () => {
  it('draws a line in the sentence it is put in, no block around it', () => {
    render(
      <p>
        Before: <InlineMarkdown content="set `after` to **2 days**, see [the job](late.md)." resolveLink={(href) => `/jobs/${href.replace('.md', '')}`} />
      </p>,
    )
    const sentence = screen.getByText(/^Before:/)
    expect(sentence).toHaveTextContent('Before: set after to 2 days, see the job.')
    expect(within(sentence).getByText('after').tagName).toBe('CODE')
    expect(within(sentence).getByRole('link', { name: 'the job' })).toHaveAttribute('href', '/jobs/late')
    expect(sentence.querySelector('p, div')).toBeNull()
  })
})
