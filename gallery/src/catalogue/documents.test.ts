import { describe, expect, it } from 'vitest'

import { guidelinesOf, openingOf, sectionOf } from './documents'

const README = `# LineChart

Values over time,
up to four series.

**You provide** \`data\`.

- A gap is a gap.

## FanChart

Ranges that widen.

**You provide** \`bands\`.

## Accessibility

What a screen reader hears.

### Its keys

| Key | What it does |
| --- | --- |
| Arrows | Read a moment |

## After

Nothing.
`

describe('the gallery’s documents', () => {
  it('open with their title and a summary, on one line', () => {
    expect(openingOf(README)).toMatchObject({ title: 'LineChart', summary: 'Values over time, up to four series.' })
    expect(openingOf(README).rest).toMatch(/^\*\*You provide\*\* `data`\./)
  })

  it('keep a README’s headings from ## on in its guidelines, not its title, summary or "You provide"', () => {
    const guidelines = guidelinesOf(README)
    expect(guidelines).toMatch(/^- A gap is a gap\.\n\n## FanChart\n\nRanges that widen\.\n\n## Accessibility/)
    expect(guidelines).not.toMatch(/LineChart|Values over time|You provide/)
  })

  it('give a section to the next heading of its level, those under it kept', () => {
    expect(sectionOf(README, 'Accessibility')).toEqual([
      'What a screen reader hears.',
      '### Its keys',
      '| Key | What it does |\n| --- | --- |\n| Arrows | Read a moment |',
    ])
    expect(sectionOf(README, 'After')).toEqual(['Nothing.'])
    expect(sectionOf(README, 'LineChart')).toBeUndefined()
  })
})
