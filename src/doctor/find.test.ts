// @vitest-environment node
import ts from 'typescript'
import { describe, expect, it } from 'vitest'

import { compare, ordered, shrunk } from './baseline.js'
import { alone, examine, parse, RULES } from './find.js'
import { BY_HAND, COMPACT, DENSE, GRIDS, HEAD_SAYS_LEFT, LAYOUT, NO_FRAME, NOT_AS_IT_IS, TIGHT, TOTALS } from './fixtures.js'
import { isElement, tagOf } from './jsx.js'
import { carried, densitiesOf, densityOf, shapeOf } from './table.js'

const found = (source: string, fileName = 'page.tsx') => examine(ts, fileName, source)
const rules = (source: string) => found(source).map((finding) => finding.rule)

/** The first `<table>` of a page, read against the Table's densities. */
function shape(source: string) {
  const file = parse(ts, 'page.tsx', source)
  let table: ReturnType<typeof shapeOf> | undefined
  const visit = (node: ts.Node): void => {
    if (!table && isElement(ts, node) && tagOf(ts, node, file) === 'table') table = shapeOf(ts, file, node)
    ts.forEachChild(node, visit)
  }
  visit(file)
  if (!table) throw new Error('no table in it')
  return table
}

describe('the doctor: a table written by hand', () => {
  it('tells the density whose classes it wrote, whatever their order and what it added to them', () => {
    expect(densityOf('w-full min-w-[44rem] text-left text-xs')).toBe('compact')
    expect(densityOf('text-xs text-left w-full')).toBe('compact')
    expect(densityOf('w-full text-left text-sm')).toBe('regular')
    expect(densityOf('w-full whitespace-nowrap text-sm')).toBe('dense')
    expect(densityOf('w-full text-sm')).toBeUndefined()
    expect(densityOf('mt-2 w-full max-w-xl text-left tabular-nums')).toBeUndefined()
  })

  it('finds each table, names its density, and says whether it can be a Table as it is', () => {
    expect(found(COMPACT)).toEqual([expect.objectContaining({ rule: 'raw-table', line: 6, fixable: true, text: expect.stringContaining('compact density') })])
    expect(found(DENSE)).toEqual([expect.objectContaining({ rule: 'raw-table', line: 4, fixable: true, text: expect.stringContaining('<Table density="dense">') })])
    expect(found(BY_HAND).filter((finding) => finding.rule === 'raw-table')).toEqual([expect.objectContaining({ line: 7, fixable: true })])
    expect(found(NO_FRAME)).toEqual([expect.objectContaining({ rule: 'raw-table', fixable: true })])
    for (const [name, source] of Object.entries(NOT_AS_IT_IS)) {
      expect(found(source), name).toEqual([expect.objectContaining({ rule: 'raw-table', fixable: false })])
    }
    expect(found(NOT_AS_IT_IS.noDensity)[0]?.text).toContain('a Table (or a DataTable')
  })

  it('keeps as a part\'s own classes those the density does not give, and nothing the density gives', () => {
    const { parts, frame, blocked } = shape(COMPACT)
    expect(blocked).toEqual([])
    expect(frame?.wrapperClassName).toBe('')
    const said = parts.map(({ component, props, classes }) => `${component}${props.length ? ` ${props.join(' ')}` : ''}${'className' in classes && classes.className ? ` .${classes.className}` : ''}`)
    expect(said).toEqual([
      'Table density="compact" .min-w-[44rem]',
      'TableHead',
      'TableRow',
      'TableHeaderCell',
      'TableHeaderCell numeric',
      'TableHeaderCell numeric',
      'TableBody',
      'TableRow',
      'TableCell .font-medium',
      'TableCell numeric',
      // On the right without digits of one width: its own class, not a figure's.
      'TableCell .text-right',
    ])
  })

  it('carries a stronger line, a row header\'s own class and a cell that does not wrap, in the dense density', () => {
    const { parts, blocked } = shape(DENSE)
    expect(blocked).toEqual([])
    const row = parts.find((part) => part.component === 'TableRow' && 'className' in part.classes && part.classes.className)
    expect(row?.classes).toMatchObject({ kind: 'words', className: 'border-border/50' })
    expect(parts.filter((part) => part.component === 'TableHeaderCell').map((part) => ('className' in part.classes ? part.classes.className : ''))).toEqual(['', '', 'capitalize'])
    expect(parts.at(-1)).toMatchObject({ component: 'TableCell', props: ['numeric'], classes: { className: 'whitespace-nowrap' } })
  })

  it('reads a class through cn(…) by its first words, and leaves an expression be where the density gives nothing', () => {
    const { parts, frame, blocked } = shape(BY_HAND)
    expect(blocked).toEqual([])
    expect(frame?.wrapperClassName).toBe('hidden sm:block')
    expect(parts.filter((part) => part.classes.kind === 'kept').map((part) => part.component)).toEqual(['TableRow'])
    expect(parts.find((part) => part.classes.kind === 'call')).toMatchObject({ component: 'TableCell', props: ['numeric'], classes: { className: '' } })
    // A tighter cell, by hand: its padding is its own, over the density's.
    expect(parts.at(-1)).toMatchObject({ component: 'TableCell', classes: { className: 'py-1.5 text-right' } })
    expect(parts.find((part) => 'className' in part.classes && part.classes.className.includes('whitespace-nowrap'))?.classes).toMatchObject({
      className: 'whitespace-nowrap py-2 font-medium',
    })
  })

  it('says why a table cannot be a Table as it is', () => {
    const why = (source: string) => shape(source).blocked
    expect(why(NOT_AS_IT_IS.rowsElsewhere)).toEqual(['a row drawn by something else than a <tr> (<StepRow>)'])
    expect(why(NOT_AS_IT_IS.builtClass)).toEqual(['a class built by an expression'])
    expect(why(NOT_AS_IT_IS.bodyOfItsOwn)[0]).toBe("a body whose classes are not the density's (+divide-y +divide-border/40)")
    expect(why(NOT_AS_IT_IS.scrollsDown)).toEqual(['it stands in a frame that scrolls down: a Table with maxHeight draws it, its headings staying in sight'])
    expect(why(NOT_AS_IT_IS.frameWithMore)).toEqual(['its frame holds or is given more than the table and its classes'])
    expect(why(NOT_AS_IT_IS.noDensity)).toEqual(["its classes are no density's"])
  })

  it('tells tight from regular by its rows and its cells, their tables being written alike', () => {
    expect(densitiesOf('w-full text-left text-sm')).toEqual(['regular', 'tight'])
    const { density, parts, blocked } = shape(TIGHT)
    expect(blocked).toEqual([])
    expect(density).toBe('tight')
    const said = parts.map(({ component, props, classes }) => `${component}${props.length ? ` ${props.join(' ')}` : ''}${'className' in classes && classes.className ? ` .${classes.className}` : ''}`)
    expect(said).toEqual([
      'Table density="tight" .min-w-[32rem] tabular-nums',
      'TableHead',
      'TableRow',
      'TableHeaderCell',
      'TableHeaderCell numeric',
      'TableBody',
      // A line a little stronger than the density's, and a cell a little taller: their own.
      'TableRow .border-border/50',
      'TableCell .py-1.5',
      'TableCell numeric .py-1.5',
    ])
    expect(found(TIGHT)[0]?.text).toContain('<Table density="tight">')
  })

  it('reads text-left said on the head as the table\'s, where it comes to the same, and not where it would not', () => {
    const { density, parts, blocked } = shape(HEAD_SAYS_LEFT)
    expect(blocked).toEqual([])
    expect(density).toBe('regular')
    // The head keeps what it said, and its own colour over the density's.
    expect(parts.find((part) => part.component === 'TableHead')?.classes).toMatchObject({ className: 'text-left text-text-secondary' })
    expect(parts.find((part) => part.component === 'TableBody')?.classes).toMatchObject({ className: 'divide-border' })

    // A row with a heading of its own would have it centred: not the same table.
    const rowHeading = HEAD_SAYS_LEFT.replace('<td className="py-2 pr-3 font-medium">{row.source}</td>', '<th className="py-2 pr-3 font-medium">{row.source}</th>')
    expect(shape(rowHeading).blocked).toEqual(["its classes are no density's"])
    // Text set elsewhere around it: its cells follow that, which a Table would not.
    const centred = HEAD_SAYS_LEFT.replace('<section>', '<section className="text-center">')
    expect(shape(centred).blocked).toEqual(["its classes are no density's"])
  })

  it('reads a foot as a TableFoot, its row set apart by the foot\'s own line', () => {
    const { parts, blocked } = shape(TOTALS)
    expect(blocked).toEqual([])
    expect(parts.filter((part) => part.component === 'TableFoot')).toHaveLength(1)
    expect(parts.find((part) => part.component === 'TableFoot')?.classes).toMatchObject({ className: '' })
    expect(shape(TOTALS.replace('<tfoot className="border-t border-border font-medium">', '<tfoot>')).blocked[0]).toBe("a foot whose classes are not the density's (+border-t +border-border +font-medium)")
  })

  it('fits a part where the density\'s classes and its own come to what it has, and says what would move otherwise', () => {
    expect(carried('py-2.5 pr-4 last:pr-0', 'py-2 pr-4 tabular-nums', ['last:pr-0'])).toEqual({ className: 'py-2 tabular-nums' })
    expect(carried('border-t border-border/40', 'border-t border-border')).toEqual({ className: 'border-border' })
    expect(carried('py-2 pr-4 font-medium last:pr-0', 'py-2 pl-4', ['last:pr-0'])).toEqual({ changes: ['+pr-4', '+font-medium'] })
    // The last cell of a row was written without the room on its right the others have.
    expect(carried('py-2.5 pr-4 last:pr-0', 'py-2.5', ['last:pr-0', 'pr-4'])).toEqual({ className: '' })
    expect(carried('py-2.5 pr-4 last:pr-0', 'py-2.5', ['last:pr-0'])).toEqual({ changes: ['+pr-4'] })
  })
})

describe('the doctor: what else is the package\'s', () => {
  it('finds a grid of tiles in a KpiGrid\'s classes, and leaves two columns of anything else alone', () => {
    const grids = found(GRIDS)
    expect(grids.map(({ rule, line, fixable }) => [rule, line, fixable])).toEqual([
      ['kpi-grid', 5, true],
      ['kpi-grid', 10, true],
      ['kpi-grid', 25, false],
    ])
    expect(grids[0]?.text).toContain('<KpiGrid>')
    expect(grids[1]?.text).toContain('<KpiGrid columns={3}>')
  })

  it('finds a title on an element and on a control of the package, never a component\'s own prop or an abbreviation\'s meaning', () => {
    const page = `import { Button, PageHeader, Panel } from 'ioiti-ui'
import { Other } from './Other.js'
export const Page = () => (
  <Panel title="Orders">
    <PageHeader title="Orders" />
    <span title={reason}>{group}</span>
    <button type="button" onClick={() => open()} title="Open it">Open</button>
    <Button title="Why">Go</Button>
    <abbr title="Profit factor">PF</abbr>
    <Other title="Its own prop" />
  </Panel>
)
`
    expect(found(page).map(({ rule, line }) => [rule, line])).toEqual([
      ['title', 6],
      ['title', 7],
      ['title', 8],
    ])
  })

  it('advises a token for a colour that stands alone in a class, and leaves one with its dark value beside it', () => {
    const page = `const FIELD = 'border-neutral-300 bg-white text-neutral-900 hover:border-neutral-500'
const BOTH = 'text-neutral-500 hover:bg-neutral-200/70 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white'
export const Mark = ({ error }: Props) => (
  <span className={cn('text-muted-foreground', error ? 'border-rose-500/50' : 'border-border')} style={{ color: '#ffffff' }}>
    <i className="bg-white text-positive dark:bg-[#141414]" />
  </span>
)
`
    const colours = found(page)
    expect(colours.map(({ rule, line }) => [rule, line])).toEqual([
      ['raw-colour', 1],
      ['raw-colour', 2],
      ['raw-colour', 4],
    ])
    expect(colours[0]?.text).toContain('border-neutral-300, bg-white, text-neutral-900, hover:border-neutral-500')
    // Each colour with its dark value beside it has its two; a dark one alone has one.
    expect(colours[1]?.text).toContain('(dark:hover:text-white)')
    expect(colours[2]?.text).toContain('border-rose-500/50')
    expect(alone('bg-white dark:bg-neutral-950 border-neutral-200 dark:border-neutral-800')).toEqual([])
    expect(RULES['raw-colour'].kind).toBe('advice')
  })

  it('advises a DescriptionList for a list of terms, and a SegmentedControl for buttons pressed one at a time', () => {
    const page = `import { Button, Hint } from 'ioiti-ui'
export const Page = ({ unit, setUnit, muted }: Props) => (
  <section>
    <dl className="grid grid-cols-2 gap-x-6 gap-y-3 text-xs">
      <div><dt>Orders</dt><dd>12</dd></div>
    </dl>
    <div className="flex gap-1" role="group" aria-label="Shown in">
      {(['money', 'percent'] as const).map((choice) => (
        <Button key={choice} size="sm" aria-pressed={choice === unit} onClick={() => setUnit(choice)}>
          {choice}
        </Button>
      ))}
    </div>
    <div role="group" aria-label="Side">
      <button type="button" aria-pressed={side === 'bid'}>Bid</button>
      <Hint content="Not while it is closed"><button type="button" aria-pressed={side === 'ask'}>Ask</button></Hint>
    </div>
    <Hint content="Mute alerts">
      <button type="button" aria-pressed={muted}>Mute</button>
    </Hint>
  </section>
)
`
    expect(found(page).map(({ rule, line }) => [rule, line])).toEqual([
      ['raw-dl', 4],
      ['pressed-group', 7],
      ['pressed-group', 14],
    ])
    expect(RULES['raw-dl'].kind).toBe('advice')
    expect(RULES['pressed-group'].kind).toBe('advice')
  })

  it('leaves alone what a line says is by hand on purpose', () => {
    const page = `export const Page = () => (
  <section>
    {/* ioiti-ui: by hand, a grid of cells that are buttons */}
    <table className="text-sm">
      <tbody><tr><td>1</td></tr></tbody>
    </table>
    <span title="Kept">x</span>
  </section>
)
`
    expect(rules(page)).toEqual(['title'])
  })

  it('reads a file that draws nothing, and one that is no JSX', () => {
    expect(found('export const total = (rows: number[]) => rows.reduce((sum, row) => sum + row, 0)\n', 'sum.ts')).toEqual([])
  })
})

describe('the doctor\'s baseline', () => {
  const today = { 'raw-table': { 'src/a.tsx': 2, 'src/b.tsx': 1 }, title: { 'src/a.tsx': 1 } }

  it('lets no more in than it holds, and says what it holds that is gone', () => {
    expect(compare(today, {})).toEqual({
      above: [
        { rule: 'raw-table', file: 'src/a.tsx', count: 2, kept: 0 },
        { rule: 'raw-table', file: 'src/b.tsx', count: 1, kept: 0 },
        { rule: 'title', file: 'src/a.tsx', count: 1, kept: 0 },
      ],
      below: [],
    })
    expect(compare(today, today)).toEqual({ above: [], below: [] })
    expect(compare({ 'raw-table': { 'src/a.tsx': 3 } }, today)).toEqual({
      above: [{ rule: 'raw-table', file: 'src/a.tsx', count: 3, kept: 2 }],
      below: [
        { rule: 'raw-table', file: 'src/b.tsx', count: 0, kept: 1 },
        { rule: 'title', file: 'src/a.tsx', count: 0, kept: 1 },
      ],
    })
  })

  it('only shrinks: brought down to what is left, never up to what came', () => {
    expect(shrunk({ 'raw-table': { 'src/a.tsx': 3, 'src/c.tsx': 1 } }, today)).toEqual({ 'raw-table': { 'src/a.tsx': 2 } })
    expect(shrunk({}, today)).toEqual({})
    expect(ordered({ title: { 'src/b.tsx': 1, 'src/a.tsx': 0 }, 'raw-table': { 'src/a.tsx': 1 } })).toEqual({ 'raw-table': { 'src/a.tsx': 1 }, title: { 'src/b.tsx': 1 } })
    expect(Object.keys(ordered({ title: { 'src/b.tsx': 1 }, 'raw-table': { 'src/a.tsx': 1 } }))).toEqual(['raw-table', 'title'])
  })
})

describe('the doctor: queries and actions wired by hand', () => {
  it("advises a query given to QueryState as its states one by one, not states of their own", () => {
    const source = `import { QueryState } from 'ioiti-ui'
export function Runs() {
  return (
    <>
      <QueryState isPending={runsQuery.isPending} error={runsQuery.error} hasData={!!runs}>
        {runs && <p>{runs.length}</p>}
      </QueryState>
      <QueryState isPending={a.isPending || b.isPending} error={a.error ?? b.error} hasData={!!a.data}>x</QueryState>
      <QueryState isPending={!ready} error={layout.error} hasData={ready}>y</QueryState>
    </>
  )
}`
    expect(found(source)).toEqual([
      expect.objectContaining({ rule: 'query-props', line: 5, text: expect.stringContaining('query={runsQuery}') }),
    ])
    expect(RULES['query-props'].kind).toBe('advice')
  })

  it('advises an earlier answer dimmed by hand', () => {
    const source = `import { cn } from 'ioiti-ui'
export const Page = () => <div className={cn('flex flex-col gap-6 transition-opacity', query.isPlaceholderData && 'opacity-60')}>x</div>`
    expect(rules(source)).toEqual(['dimmed-by-hand'])
  })

  it("advises an action's error drawn by hand, once for each", () => {
    const source = `import { Alert, AlertDescription } from 'ioiti-ui'
export const Page = () => (
  <>
    {ask.error && <p role="alert" className="mt-2 text-sm text-negative">{ask.error.message}</p>}
    {start.error && (
      <Alert tone="danger" role="alert">
        <AlertDescription>{start.error?.message}</AlertDescription>
      </Alert>
    )}
    <p role="alert">{words}</p>
  </>
)`
    expect(found(source).map((finding) => [finding.rule, finding.line])).toEqual([
      ['error-by-hand', 4],
      ['error-by-hand', 7],
    ])
  })
})

describe('the doctor: a page laid out by hand', () => {
  it('finds bars of controls and parts side by side in the components\' classes, and pages standing in a column of their own', () => {
    expect(found(LAYOUT).map((finding) => [finding.rule, finding.line, finding.fixable])).toEqual([
      ['filter-bar', 6, true],
      ['filter-bar', 13, true],
      ['columns', 31, true],
      ['columns', 35, true],
      ['page-stack', 48, undefined],
      ['page-stack', 55, undefined],
    ])
    const texts = found(LAYOUT).map((finding) => finding.text)
    expect(texts[0]).toContain('<FilterBar align="end">')
    expect(texts[1]).toContain('<FilterBar align="end" label="Narrow the list">')
    expect(texts[2]).toContain('<Columns density="compact">')
    expect(texts[3]).toContain('<Columns from="xl">')
    expect(RULES['filter-bar'].kind).toBe('drift')
    expect(RULES.columns.kind).toBe('drift')
    expect(RULES['page-stack'].kind).toBe('advice')
  })
})

describe('the doctor: a part that jumps open', () => {
  it('is said as advice under the button that opens it, never a layer, a row nor what no button opens', () => {
    const page = `
      export const Page = () => (
        <>
          <button aria-expanded={open} onClick={toggle}>Items</button>
          {open && <div className="pt-4">Items</div>}
          {open ? (<p>More</p>) : null}
          {open && <div className="absolute top-8">A layer</div>}
          {open && <tr><td>A row</td></tr>}
          {late && <p>Late</p>}
          <button aria-haspopup="menu" aria-expanded={menu}>Menu</button>
          {menu && <div>Menu</div>}
        </>
      )`
    expect(found(page).map((finding) => [finding.rule, finding.line])).toEqual([['fold-by-hand', 5], ['fold-by-hand', 6]])
    expect(RULES['fold-by-hand'].kind).toBe('advice')
  })
})
