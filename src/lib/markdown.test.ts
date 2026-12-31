import { describe, expect, it } from 'vitest'

import { anchorOf, inline, markdownHeadings, markdownText, plain, readMarkdown } from './markdown.js'

const lines = (...text: string[]) => text.join('\n')
const paragraph = (text: string) => ({ type: 'paragraph', text })

describe('the blocks of a document', () => {
  it('are its headings, paragraphs and rules', () => {
    expect(readMarkdown(lines('# Orders', '', 'A line', 'that goes on.', '', '---', '', '## Sent ##', '###nothing'))).toEqual([
      { type: 'heading', level: 1, text: 'Orders', id: 'orders' },
      paragraph('A line that goes on.'),
      { type: 'rule' },
      { type: 'heading', level: 2, text: 'Sent', id: 'sent' },
      paragraph('###nothing'),
    ])
  })

  it('are read the same whatever ends their lines', () => {
    expect(readMarkdown('# Orders\r\n\r\nA line\r\nthat goes on.')).toEqual(readMarkdown('# Orders\n\nA line\nthat goes on.'))
  })

  it('are a numbered list’s steps, each with what is indented under it', () => {
    const steps = lines(
      '1. Get the files:',
      '',
      '   ```bash',
      '   curl -O example.com',
      '',
      '     tar x',
      '   ```',
      '',
      '   Then look at them.',
      '2. Start:',
      '   - on a server',
      '   - on a laptop,',
      '     plugged in',
      '',
      'Done.',
    )
    expect(readMarkdown(steps)).toEqual([
      {
        type: 'list',
        ordered: true,
        start: 1,
        items: [
          [
            paragraph('Get the files:'),
            { type: 'code', language: 'bash', code: 'curl -O example.com\n\n  tar x' },
            paragraph('Then look at them.'),
          ],
          [
            paragraph('Start:'),
            { type: 'list', ordered: false, start: 1, items: [[paragraph('on a server')], [paragraph('on a laptop, plugged in')]] },
          ],
        ],
      },
      paragraph('Done.'),
    ])
  })

  it('are a list where its marker changes, a list of its own where its number does not start it', () => {
    const read = readMarkdown(lines('- one', '', '- two', 'goes on', '* other', '', '3. third', '4. fourth'))
    expect(read).toEqual([
      { type: 'list', ordered: false, start: 1, items: [[paragraph('one')], [paragraph('two goes on')]] },
      { type: 'list', ordered: false, start: 1, items: [[paragraph('other')]] },
      { type: 'list', ordered: true, start: 3, items: [[paragraph('third')], [paragraph('fourth')]] },
    ])
    // A number in the middle of a sentence is no list.
    expect(readMarkdown(lines('It was in', '2026. A good year.'))).toEqual([paragraph('It was in 2026. A good year.')])
  })

  it('are code as it is written, to the end where nothing closes it', () => {
    expect(readMarkdown(lines('````md', '```js', '**1**', '```', '````', '~~~', '# no heading'))).toEqual([
      { type: 'code', language: 'md', code: '```js\n**1**\n```' },
      { type: 'code', language: '', code: '# no heading' },
    ])
  })

  it('are tables, their columns aligned as their second line says, a cell missing left empty', () => {
    expect(readMarkdown(lines('| Plan | Price | Seats |', '| :-- | --: | :-: |', '| Team | 12 € | a \\| b |', '| Solo |', 'After.'))).toEqual([
      {
        type: 'table',
        head: ['Plan', 'Price', 'Seats'],
        align: ['left', 'right', 'center'],
        rows: [
          ['Team', '12 €', 'a | b'],
          ['Solo', '', ''],
        ],
      },
      paragraph('After.'),
    ])
    expect(readMarkdown('| not a table |')).toEqual([paragraph('| not a table |')])
  })

  it('are quotes, and GitHub’s five callouts', () => {
    expect(readMarkdown(lines('> Said', '> so.', '', '> [!WARNING]', '> It is sold:', '> - at once', '', '> [!other]'))).toEqual([
      { type: 'quote', blocks: [paragraph('Said so.')] },
      {
        type: 'callout',
        kind: 'warning',
        blocks: [paragraph('It is sold:'), { type: 'list', ordered: false, start: 1, items: [[paragraph('at once')]] }],
      },
      { type: 'quote', blocks: [paragraph('[!other]')] },
    ])
    const kinds = ['NOTE', 'TIP', 'IMPORTANT', 'WARNING', 'CAUTION']
    expect(kinds.map((kind) => readMarkdown(`> [!${kind}]\n> Words`)[0])).toEqual(
      kinds.map((kind) => ({ type: 'callout', kind: kind.toLowerCase(), blocks: [paragraph('Words')] })),
    )
  })

  it('are pictures alone on their line; one in a sentence is its words', () => {
    expect(readMarkdown(lines('![The orders](pictures/orders.webp "Orders of a day")', '', 'See ![the orders](a.webp) there.'))).toEqual([
      { type: 'picture', src: 'pictures/orders.webp', alt: 'The orders', caption: 'Orders of a day' },
      paragraph('See ![the orders](a.webp) there.'),
    ])
    expect(plain('See ![the orders](a.webp) there.')).toBe('See the orders there.')
  })

  it('leave out what draws nothing: comments, and the links a document defines', () => {
    const read = readMarkdown(
      lines('<!-- not', 'drawn -->', '[guide]: https://example.com/guide', '', 'See [the guide][guide], [Guide] and [other].', '', '```', '<!-- code -->', '[guide]: x', '```'),
    )
    expect(read).toEqual([
      paragraph('See [the guide](https://example.com/guide), [Guide](https://example.com/guide) and [other].'),
      { type: 'code', language: '', code: '<!-- code -->\n[guide]: x' },
    ])
  })

  it('keep HTML as the text it is written with', () => {
    expect(readMarkdown('<img src=x onerror=alert(1)>')).toEqual([paragraph('<img src=x onerror=alert(1)>')])
    expect(inline('<img src=x onerror=alert(1)>')).toEqual([{ type: 'text', text: '<img src=x onerror=alert(1)>' }])
  })
})

describe('a line', () => {
  it('is code, strong and emphasised words and links, one inside another', () => {
    expect(inline('**`Sheet` opens**, *then* [the `Dialog`](/dialog).')).toEqual([
      { type: 'strong', text: 'Sheet opens', parts: [{ type: 'code', text: 'Sheet' }, { type: 'text', text: ' opens' }] },
      { type: 'text', text: ', ' },
      { type: 'emphasis', text: 'then', parts: [{ type: 'text', text: 'then' }] },
      { type: 'text', text: ' ' },
      { type: 'link', text: 'the Dialog', href: '/dialog', parts: [{ type: 'text', text: 'the ' }, { type: 'code', text: 'Dialog' }] },
      { type: 'text', text: '.' },
    ])
    expect(inline('Write to <mailto:a@example.com> or see <https://example.com>.').filter((part) => part.type === 'link')).toEqual([
      { type: 'link', text: 'a@example.com', href: 'mailto:a@example.com', parts: [{ type: 'text', text: 'a@example.com' }] },
      { type: 'link', text: 'https://example.com', href: 'https://example.com', parts: [{ type: 'text', text: 'https://example.com' }] },
    ])
  })

  it('keeps a mark without its pair, one that is escaped, one in code, and an underscore', () => {
    for (const text of ['10 * 1024', 'image/*', '**open', '[words] alone', 'snake_case_name', 'a [b](c d)']) {
      expect(inline(text)).toEqual([{ type: 'text', text }])
    }
    expect(plain('\\*as it is\\* and `**`, `` a`b ``')).toBe('*as it is* and **, a`b')
  })
})

describe('the headings of a document', () => {
  // As GitHub makes them: the same list holds whatever else reads the document.
  it.each([
    ['Install and start', 'install-and-start'],
    ['What it costs, per month', 'what-it-costs-per-month'],
    ['`config.json`: its keys', 'configjson-its-keys'],
    ['Stop-loss & take-profit', 'stop-loss--take-profit'],
    ['Réglages de l’été', 'réglages-de-lété'],
    ['1. Get the files', '1-get-the-files'],
    ['snake_case and `--flag`', 'snake_case-and---flag'],
    ['**Strong** [words](/there) → *there*', 'strong-words--there'],
  ])('%s has the address %s', (words, id) => {
    expect(markdownHeadings(`## ${words}`)[0].id).toBe(id)
    expect(anchorOf(plain(words))).toBe(id)
  })

  it('are told apart when they say the same, and leave out those of a quote or a list', () => {
    expect(markdownHeadings(lines('# Orders', '## Example', '> ## Example', '- # Example', '## Example', '### `Code`'))).toEqual([
      { id: 'orders', label: 'Orders', level: 1 },
      { id: 'example', label: 'Example', level: 2 },
      { id: 'example-3', label: 'Example', level: 2 },
      { id: 'code', label: 'Code', level: 3 },
    ])
  })
})

describe('the words of a document', () => {
  it('are its own, a line for each paragraph, item and row, without their marks', () => {
    const text = markdownText(
      lines(
        '# Late orders',
        '<!-- to review -->',
        'Sent **every morning**, see [the job](/jobs/late).',
        '',
        '1. Open `Jobs`.',
        '   - Then the last one.',
        '2. Press *Run*.',
        '',
        '| Setting | Default |',
        '| --- | --: |',
        '| `after` | 2 days |',
        '',
        '> [!NOTE]',
        '> Nothing is sent on a **Sunday**.',
        '',
        '```shell',
        'run late-orders --dry',
        '```',
        '',
        '---',
        '',
        '![The last run](run.webp)',
      ),
    )
    expect(text.split('\n')).toEqual([
      'Late orders',
      'Sent every morning, see the job.',
      'Open Jobs.',
      'Then the last one.',
      'Press Run.',
      'Setting\tDefault',
      'after\t2 days',
      'Nothing is sent on a Sunday.',
      'run late-orders --dry',
      'The last run',
    ])
  })

  it('are none where the document has none', () => {
    expect(markdownText('')).toBe('')
    expect(markdownText('<!-- nothing yet -->')).toBe('')
  })
})
