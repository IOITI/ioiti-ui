import { render } from '@testing-library/react'
import * as React from 'react'
import * as jsxRuntime from 'react/jsx-runtime'
import ts from 'typescript'
import { describe, expect, it } from 'vitest'

import { Columns } from '../components/Columns.js'
import { FilterBar } from '../components/FilterBar.js'
import { KpiGrid, KpiTile } from '../components/KpiTile.js'
import { SignedValue } from '../components/status.js'
import { Table, TableBody, TableCell, TableFoot, TableHead, TableHeaderCell, TableRow } from '../components/Table.js'
import { Button } from '../components/ui/button.js'
import { Select } from '../components/ui/form.js'
import { Skeleton } from '../components/ui/skeleton.js'
import { cn } from '../lib/utils.js'
import { fix } from './fix.js'
import { BY_HAND, COMPACT, DENSE, GRIDS, HEAD_SAYS_LEFT, LAYOUT, NO_FRAME, NOT_AS_IT_IS, TIGHT, TOTALS } from './fixtures.js'

const fixed = (source: string, fileName = 'page.tsx') => fix(ts, fileName, source)

describe('doctor --fix: a table written by hand', () => {
  it('writes it as a Table, its frame gone and its lines one step back, the components imported in their order', () => {
    const { output, changes, notes } = fixed(COMPACT)
    expect(output).toBe(`import { SignedValue, Table, TableBody, TableCell, TableHead, TableHeaderCell, TableRow } from 'ioiti-ui'

export function Periods({ rows }: { rows: Row[] }) {
  return (
    <Table density="compact" className="min-w-[44rem]">
      <TableHead>
        <TableRow>
          <TableHeaderCell>Period</TableHeaderCell>
          <TableHeaderCell numeric>Orders</TableHeaderCell>
          <TableHeaderCell numeric>Change</TableHeaderCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {rows.map(({ label, summary }) => (
          <TableRow key={label}>
            <TableCell className="font-medium">{label}</TableCell>
            <TableCell numeric>{summary.count}</TableCell>
            <TableCell className="text-right">
              <SignedValue value={summary.change} kind="percent" />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
`)
    expect(changes).toEqual([{ line: 6, text: 'a table written by hand is a Table (density="compact"), its frame the Table\'s own; 3 of its parts keep classes of their own' }])
    expect(notes).toEqual([])
    // Written again, nothing is left to write.
    expect(fixed(output)).toEqual({ output, changes: [], notes: [] })
  })

  it('keeps what a hand added: a line a little stronger, a name, a scope, a class of a row header', () => {
    const { output } = fixed(DENSE)
    expect(output).toBe(`import { Table, TableBody, TableCell, TableHead, TableHeaderCell, TableRow } from 'ioiti-ui'

export function Horizons({ rows }: { rows: Row[] }) {
  return (
    <Table density="dense" aria-label="By horizon">
      <TableHead>
        <TableRow>
          <TableHeaderCell scope="col">
            After
          </TableHeaderCell>
          <TableHeaderCell numeric scope="col">
            Moved
          </TableHeaderCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {rows.map((row) => (
          <TableRow key={row.minutes} className="border-border/50">
            <TableHeaderCell scope="row" className="capitalize">
              {row.label}
            </TableHeaderCell>
            <TableCell numeric className="whitespace-nowrap">{row.moved}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
`)
  })

  it('gives the frame\'s own classes to the Table\'s, reads a class through cn(…), and leaves a caption and a comment where they are', () => {
    const { output, changes } = fixed(BY_HAND)
    expect(output).toBe(`import { Button, cn, Table, TableBody, TableCell, TableHead, TableHeaderCell, TableRow } from 'ioiti-ui'

export function Services({ services, withOwner }: Props) {
  return (
    // Positioned: the last column's name, for screen readers alone, stays in the frame that scrolls it.
    <Table density="compact" wrapperClassName="hidden sm:block">
      <caption className="sr-only">Services</caption>
      <TableHead>
        <TableRow>
          <TableHeaderCell>Service</TableHeaderCell>
          {withOwner && <TableHeaderCell>Owner</TableHeaderCell>}
          <TableHeaderCell numeric>Restarts</TableHeaderCell>
          <TableHeaderCell>
            <span className="sr-only">Restart</span>
          </TableHeaderCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {services.map((service) => {
          const late = service.restarts > 3
          return (
            <TableRow key={service.id} className={cn(late && 'font-semibold')}>
              <TableCell className="whitespace-nowrap py-2 font-medium">{service.name}</TableCell>
              {withOwner && <TableCell className="text-muted-foreground">{service.owner}</TableCell>}
              <TableCell numeric className={cn(late && 'text-warning')}>{service.restarts}</TableCell>
              <TableCell className="py-1.5 text-right">
                <Button size="xs" onClick={() => restart(service.id)}>
                  Restart
                </Button>
              </TableCell>
            </TableRow>
          )
        })}
      </TableBody>
    </Table>
  )
}
`)
    expect(changes).toHaveLength(1)
  })

  it('brings a Table\'s frame to a table that had none', () => {
    const { output, changes } = fixed(NO_FRAME)
    expect(output).toContain('    <Table density="compact">\n      <TableHead>')
    expect(output).toContain('<h2>Queues</h2>')
    expect(output.startsWith("import { Table, TableBody, TableCell, TableHead, TableHeaderCell, TableRow } from 'ioiti-ui'\n\nexport const Queues")).toBe(true)
    expect(changes[0]?.text).toBe('a table written by hand is a Table (density="compact")')
  })

  it('leaves by hand what it cannot write as it is, and says why', () => {
    for (const [name, source] of Object.entries(NOT_AS_IT_IS)) {
      const { output, changes, notes } = fixed(source)
      expect(output, name).toBe(source)
      expect(changes, name).toEqual([])
      expect(notes, name).toHaveLength(1)
    }
    expect(fixed(NOT_AS_IT_IS.rowsElsewhere).notes[0]).toEqual({ line: 2, text: 'a table left by hand: a row drawn by something else than a <tr> (<StepRow>)' })
  })

  it('leaves a table alone where the file gives a component\'s name another meaning, or says it is by hand', () => {
    const own = COMPACT.replace("import { SignedValue } from 'ioiti-ui'", "import { SignedValue } from 'ioiti-ui'\nimport { TableRow } from './rows.js'")
    expect(fixed(own).output).toBe(own)
    expect(fixed(own).notes[0]?.text).toBe('a table left by hand: TableRow names something else in this file')
    const marked = COMPACT.replace('      <table', '      {/* ioiti-ui: by hand, kept as it is */}\n      <table')
    expect(fixed(marked)).toEqual({ output: marked, changes: [], notes: [] })
  })

  it('uses the name the file already gives a component, and adds to an import written line by line', () => {
    const aliased = COMPACT.replace("import { SignedValue } from 'ioiti-ui'", "import {\n  SignedValue,\n  Table as Sheet,\n} from 'ioiti-ui'")
    const { output } = fixed(aliased)
    expect(output).toContain("import {\n  SignedValue,\n  Table as Sheet,\n  TableBody,\n  TableCell,\n  TableHead,\n  TableHeaderCell,\n  TableRow,\n} from 'ioiti-ui'")
    expect(output).toContain('<Sheet density="compact" className="min-w-[44rem]">')
    expect(output).toContain('</Sheet>')
  })
})

describe('doctor --fix: a grid of tiles written by hand', () => {
  it('writes it as a KpiGrid, its columns said where they are not four, its own classes kept', () => {
    const { output, changes, notes } = fixed(GRIDS)
    expect(output).toContain("import { KpiGrid, KpiTile, Skeleton } from 'ioiti-ui'")
    expect(output).toContain('    <KpiGrid>\n      <Skeleton className="h-28" />\n      <Skeleton className="h-28" />\n    </KpiGrid>')
    expect(output).toContain('    <KpiGrid columns={3} className="mt-2">\n      <KpiTile label="Orders" value="12" />')
    // Not a KpiGrid's columns, two columns of something else: as they were.
    expect(output).toContain('<div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">')
    expect(output).toContain('<div className="grid grid-cols-2 gap-3 sm:gap-4">\n      <p>One</p>')
    expect(changes.map((change) => change.text)).toEqual(['a grid written by hand is a KpiGrid', 'a grid written by hand is a KpiGrid (columns={3})'])
    expect(notes).toEqual([{ line: 25, text: 'a grid of tiles left by hand: it is given more than its classes, which a KpiGrid does not take' }])
  })
})

// The proof that nothing moves: a page drawn as it was written by hand, and drawn as --fix writes it, has the same
// classes on every element of its table, and the same words. What may differ is listed, and nothing else passes.
describe('doctor --fix: nothing moves', () => {
  const MODULES: Record<string, unknown> = {
    react: React,
    'react/jsx-runtime': jsxRuntime,
    'ioiti-ui': { Button, cn, Columns, FilterBar, KpiGrid, KpiTile, Select, SignedValue, Skeleton, Table, TableBody, TableCell, TableFoot, TableHead, TableHeaderCell, TableRow },
  }
  /** A page's source as the components it exports. */
  function load(source: string): Record<string, React.ComponentType<Record<string, unknown>>> {
    const { outputText } = ts.transpileModule(source, {
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX },
    })
    const exports = {}
    // eslint-disable-next-line @typescript-eslint/no-implied-eval -- a fixture of this file, compiled here
    new Function('require', 'exports', outputText)((name: string) => MODULES[name], exports)
    return exports
  }
  const classes = (element: Element) => new Set((element.getAttribute('class') ?? '').split(/\s+/).filter(Boolean))
  /** What an element of a Table may have that the hand-written one had not. */
  const gained = (element: Element) => {
    const last = element.matches('td, th') && !element.nextElementSibling
    // A Table says where its text starts; a hand-written one may have said it on its head, to the same effect.
    return new Set(['last:pr-0', ...(last ? ['pr-4'] : []), ...(element.matches('table') ? ['text-left'] : [])])
  }

  function drawn(source: string, name: string, props: Record<string, unknown>) {
    const Page = load(source)[name]
    if (!Page) throw new Error(`${name} is not exported`)
    const { container, unmount } = render(<Page {...props} />)
    const table = container.querySelector('table')
    const found = {
      words: container.textContent,
      frame: table?.parentElement ? classes(table.parentElement) : new Set<string>(),
      // A frame is a div that lets the table scroll sideways: the test's own container is none.
      framed: Boolean(table?.parentElement?.classList.contains('overflow-x-auto')),
      parts: table ? [table, ...table.querySelectorAll('*')].map((element) => ({ tag: element.tagName, classes: classes(element), may: gained(element), scope: element.getAttribute('scope') })) : [],
    }
    unmount()
    return found
  }

  const PAGES: [string, string, string, Record<string, unknown>][] = [
    ['compact', COMPACT, 'Periods', { rows: [{ label: 'May', summary: { count: 12, change: 1.5 } }, { label: 'June', summary: { count: 9, change: -2 } }] }],
    ['dense', DENSE, 'Horizons', { rows: [{ minutes: 5, label: 'five minutes', moved: '+3' }] }],
    ['by hand', BY_HAND, 'Services', { withOwner: true, services: [{ id: 'a', name: 'Recorder', owner: 'Ops', restarts: 5 }, { id: 'b', name: 'Trader', owner: 'Desk', restarts: 0 }] }],
    ['no frame', NO_FRAME, 'Queues', { queues: [{ name: 'orders', waiting: 3 }] }],
    ['tight', TIGHT, 'Quality', { days: [{ id: 'a', label: 'Monday', bars: 8640 }, { id: 'b', label: 'Tuesday', bars: 8612 }] }],
    ['the head says left', HEAD_SAYS_LEFT, 'Compared', { rows: [{ id: 'a', source: 'Here', signals: 4 }, { id: 'b', source: 'There', signals: 3 }] }],
    ['totals', TOTALS, 'Steps', { steps: [{ id: 'a', label: 'Read', took: '12 ms' }, { id: 'b', label: 'Decide', took: '3 ms' }], total: '15 ms' }],
  ]

  it.each(PAGES)('%s: every part of the table has the classes it had', (_name, source, component, props) => {
    const before = drawn(source, component, props)
    const { output, notes } = fixed(source)
    expect(notes).toEqual([])
    expect(output).not.toBe(source)
    const after = drawn(output, component, props)

    expect(after.words).toBe(before.words)
    expect(after.parts.map((part) => part.tag)).toEqual(before.parts.map((part) => part.tag))
    after.parts.forEach((part, index) => {
      const was = before.parts[index]?.classes ?? new Set<string>()
      const more = [...part.classes].filter((token) => !was.has(token) && !part.may.has(token))
      const less = [...was].filter((token) => !part.classes.has(token))
      expect({ part: `${index} ${part.tag}`, more, less }).toEqual({ part: `${index} ${part.tag}`, more: [], less: [] })
      // A scope said by hand is kept; a Table says the one a hand left unsaid.
      if (before.parts[index]?.scope) expect(part.scope).toBe(before.parts[index]?.scope)
    })
    // Its frame: the Table's own, which has all the hand-written one had, positioned and free to shrink besides.
    expect(after.framed).toBe(true)
    if (before.framed) {
      expect([...before.frame].filter((token) => !after.frame.has(token))).toEqual([])
      expect([...after.frame].filter((token) => !before.frame.has(token) && !['relative', 'min-w-0'].includes(token))).toEqual([])
    }
  })

  it('a grid of tiles has the classes it had', () => {
    const grids = (source: string) => {
      const { container, unmount } = render(React.createElement(load(source).Figures as React.ComponentType<{ loading: boolean }>, { loading: false }))
      const found = [...classes(container.firstElementChild as Element)].sort()
      unmount()
      return found
    }
    expect(grids(fixed(GRIDS).output)).toEqual(grids(GRIDS))
  })

  it('a page laid out by hand has, on every element, the classes, the role and the name it had', () => {
    const page = (source: string) => {
      const { container, unmount } = render(React.createElement(load(source).LogsPage as React.ComponentType<{ services: [] }>, { services: [] }))
      const found = [...container.querySelectorAll('*')].map((element) => ({
        tag: element.tagName,
        classes: [...classes(element)].sort(),
        role: element.getAttribute('role'),
        name: element.getAttribute('aria-label'),
      }))
      unmount()
      return found
    }
    const { output, notes } = fixed(LAYOUT)
    expect(notes).toEqual([])
    expect(page(output)).toEqual(page(LAYOUT))
  })
})

describe('doctor --fix: a page laid out by hand', () => {
  it('writes the bars of controls and the parts side by side as the components, and leaves the rest', () => {
    const { output, changes } = fixed(LAYOUT)
    expect(output).toContain("import { Button, Columns, FilterBar, Select } from 'ioiti-ui'")
    expect(output).toContain('      <FilterBar align="end">\n        <Select aria-label="Service" options={services} />')
    expect(output).toContain('      <FilterBar align="end" label="Narrow the list">\n        <label')
    expect(output).toContain('      <Columns density="compact">\n        <section>Queues</section>')
    expect(output).toContain('      <Columns from="xl">\n        <section>Ask</section>')
    expect(output).toContain('<div className="mt-6 flex flex-wrap items-center gap-2">')
    expect(output).toContain('<div className="flex flex-wrap items-center justify-between gap-3">')
    expect(output).toContain('<div className="mt-4 grid gap-6 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">')
    // A page standing in a column of its own is advice: what it would be is the page's to write.
    expect(output).toContain('<div className="flex flex-col gap-6">')
    expect(changes.map((change) => change.text)).toEqual([
      'a bar of controls written by hand is a FilterBar (align="end")',
      'a bar of controls written by hand is a FilterBar (align="end")',
      'parts side by side written by hand are Columns (density="compact")',
      'parts side by side written by hand are Columns (from="xl")',
    ])
    expect(fixed(output)).toEqual({ output, changes: [], notes: [] })
  })
})

describe('doctor --fix: what Table gained', () => {
  it('writes a tight table, a head that said where text starts, and a foot', () => {
    expect(fixed(TIGHT).output).toContain(`    <Table density="tight" className="min-w-[32rem] tabular-nums">
      <TableHead>
        <TableRow>
          <TableHeaderCell>Day</TableHeaderCell>
          <TableHeaderCell numeric>Bars</TableHeaderCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {days.map((day) => (
          <TableRow key={day.id} className="border-border/50">
            <TableCell className="py-1.5">{day.label}</TableCell>
            <TableCell numeric className="py-1.5">{day.bars}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>`)
    expect(fixed(HEAD_SAYS_LEFT).output).toContain(`      <Table>
        <TableHead className="text-left text-text-secondary">`)
    const totals = fixed(TOTALS)
    expect(totals.output).toContain(`      <TableFoot>
        <TableRow>
          <TableCell>All</TableCell>
          <TableCell numeric>{total}</TableCell>
        </TableRow>
      </TableFoot>`)
    expect(totals.output.startsWith("import { Table, TableBody, TableCell, TableFoot, TableHead, TableHeaderCell, TableRow } from 'ioiti-ui'")).toBe(true)
    expect(totals.notes).toEqual([])
  })
})
