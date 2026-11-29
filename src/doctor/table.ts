// A table an application wrote by hand, read against the package's Table: which density draws its classes, and what
// each of its parts would be as a part of a Table, without a class moving. The package's own classes (recipes.ts) are
// the measure, and tailwind-merge the judge, as `cn` is the components': a part fits where the density's classes and
// what the hand-written part adds to them come to the classes it has today.
import { twMerge } from 'tailwind-merge'
import type * as TS from 'typescript'

import { KPI_GRID, KPI_GRID_COLUMNS, TABLE_DENSITY, TABLE_FRAME } from '../lib/recipes.js'
import type { TableRecipe } from '../lib/recipes.js'
import { attributesOf, childrenOf, classesOf, slotsOf, spreads, tagOf, tokens } from './jsx.js'
import type { Classes, Element } from './jsx.js'

export type Density = keyof typeof TABLE_DENSITY

/** How a part's classes are written again, once its component gives the density's. */
export type Rewritten =
  /** It had none, and needs none. */
  | { kind: 'none' }
  /** Plain words: the attribute holds what is left of them, or goes with nothing left. */
  | { kind: 'words'; attribute: TS.JsxAttribute; className: string }
  /** A `cn('…', more)`: its first words hold what is left of them, or go. */
  | { kind: 'call'; attribute: TS.JsxAttribute; call: TS.CallExpression; first: TS.Expression; className: string }
  /** An expression where the density gives the part nothing: left as it is. */
  | { kind: 'kept' }

/** A part of the table as a part of a Table: its component, what it is given, and the classes it keeps of its own. */
export interface PartPlan {
  element: Element
  component: 'Table' | 'TableHead' | 'TableBody' | 'TableFoot' | 'TableRow' | 'TableHeaderCell' | 'TableCell'
  /** The props it gains, as written: `density="compact"`, `numeric`. */
  props: string[]
  classes: Rewritten
}

/** The frame the table scrolls in, where it is a `div` that does that alone: it goes, the Table bringing its own. */
export interface FramePlan {
  element: TS.JsxElement
  /** What it has besides the scrolling: the Table's `wrapperClassName`. */
  wrapperClassName: string
}

export interface TableShape {
  table: Element
  /** The density whose classes its `<table>` has; none where it has another's. */
  density?: Density
  /** Why it cannot be rewritten as it is: empty where it can. */
  blocked: string[]
  parts: PartPlan[]
  frame?: FramePlan
}

// `tight` and `regular` write the same classes on the `<table>`: their rows and cells tell them apart, and a table is
// tried against each density whose table it has (shapeOf).
const DENSITIES: Density[] = ['compact', 'dense', 'regular', 'tight']
const same = (a: Set<string>, b: Set<string>) => a.size === b.size && [...a].every((token) => b.has(token))

/**
 * What a hand-written part keeps as its own classes once the component gives `base`: its classes that `base` does not
 * write. They fit where base and they, merged as `cn` merges them, are the classes it has today, give or take what
 * `allowed` lists. Otherwise, what would change.
 */
export function carried(base: string, given: string, allowed: readonly string[] = []): { className: string } | { changes: string[] } {
  const written = new Set(tokens(base))
  const own = tokens(given).filter((token) => !written.has(token))
  const after = new Set(tokens(twMerge(base, own.join(' '))))
  const before = new Set(tokens(twMerge(given)))
  const gained = [...after].filter((token) => !before.has(token) && !allowed.includes(token))
  const lost = [...before].filter((token) => !after.has(token))
  if (gained.length || lost.length) return { changes: [...gained.map((token) => `+${token}`), ...lost.map((token) => `-${token}`)] }
  return { className: own.join(' ') }
}

/**
 * The density whose `<table>` classes these are: every one of them written, whatever else is. A class that would
 * override one (another size of text) makes it another table, not that density with a class of its own.
 */
export function densitiesOf(given: string): Density[] {
  const written = new Set(tokens(given))
  return DENSITIES.filter((density) => tokens(TABLE_DENSITY[density].table).every((token) => written.has(token)) && 'className' in carried(TABLE_DENSITY[density].table, given))
}

/** The first of them: the density a table is said to be in, before its rows and cells are read. */
export function densityOf(given: string): Density | undefined {
  return densitiesOf(given)[0]
}

const WORDS_ONLY = 'a class built by an expression'
/** The functions that merge classes: what their first argument says, the others add to. */
const MERGERS = new Set(['cn', 'clsx', 'cx', 'twMerge', 'classNames'])

/** The classes of a part, as far as they can be read: plain words, the first words of a `cn(…)`, or neither. */
type Read =
  | { kind: 'none' }
  | { kind: 'words'; text: string; attribute: TS.JsxAttribute }
  | { kind: 'call'; text: string; attribute: TS.JsxAttribute; call: TS.CallExpression; first: TS.Expression }
  | { kind: 'opaque' }

function readClasses(ts: typeof TS, file: TS.SourceFile, element: Element): Read {
  const classes: Classes = classesOf(ts, element, file)
  if (classes.kind !== 'expression') return classes
  const given = classes.attribute.initializer
  const call = given && ts.isJsxExpression(given) ? given.expression : undefined
  const first = call && ts.isCallExpression(call) && ts.isIdentifier(call.expression) && MERGERS.has(call.expression.text) ? call.arguments[0] : undefined
  if (call && ts.isCallExpression(call) && first && (ts.isStringLiteral(first) || ts.isNoSubstitutionTemplateLiteral(first))) {
    return { kind: 'call', text: first.text, attribute: classes.attribute, call, first }
  }
  return { kind: 'opaque' }
}

/** A class that sets where text starts otherwise than on the left. */
const NOT_LEFT = /^(?:[a-z-]+:)*text-(?:center|right|end|justify)$/

/**
 * Whether a table says `text-left` on its head and not on itself, to the same effect: its headings start on the left
 * either way, its cells do by themselves, no row has a heading of its own (which would be centred), and nothing
 * around it in the file sets the text elsewhere (its cells would follow that, and a Table would bring them back).
 */
function startsLeftOnHead(ts: typeof TS, file: TS.SourceFile, table: Element): boolean {
  let onHead = false
  let rowHeading = false
  childrenOf(ts, table, (section) => {
    const name = tagOf(ts, section, file)
    const says = (element: Element) => {
      const classes = classesOf(ts, element, file)
      return classes.kind === 'words' && tokens(classes.text).includes('text-left')
    }
    if (name === 'thead') {
      if (says(section)) onHead = true
      childrenOf(ts, section, (row) => {
        if (says(row)) onHead = true
      })
    } else if (name === 'tbody' || name === 'tfoot') {
      childrenOf(ts, section, (row) => childrenOf(ts, row, (cell) => {
        if (tagOf(ts, cell, file) === 'th') rowHeading = true
      }))
    }
  })
  if (!onHead || rowHeading) return false
  for (let node: TS.Node = table.parent; node && !ts.isSourceFile(node); node = node.parent) {
    if (!ts.isJsxElement(node)) continue
    const classes = classesOf(ts, node, file)
    if (classes.kind === 'expression' || (classes.kind === 'words' && tokens(classes.text).some((token) => NOT_LEFT.test(token)))) return false
  }
  return true
}

/**
 * A hand-written `<table>`, read: its density, its parts as a Table's, or why not. It is tried against each density
 * whose `<table>` classes it has, and is the one whose every part fits, with the fewest classes of its own to keep;
 * where none fits, the first, with why.
 */
export function shapeOf(ts: typeof TS, file: TS.SourceFile, table: Element): TableShape {
  const root = readClasses(ts, file, table)
  if (root.kind === 'opaque') return { table, blocked: [WORDS_ONLY], parts: [] }
  const own = root.kind === 'none' ? '' : root.text
  let candidates = densitiesOf(own)
  // `text-left` on the head, the table's in all but where it is written.
  const leftOnHead = candidates.length === 0 && !tokens(own).includes('text-left') && startsLeftOnHead(ts, file, table)
  if (leftOnHead) candidates = densitiesOf(`${own} text-left`)
  if (candidates.length === 0) return { table, blocked: ["its classes are no density's"], parts: [] }
  const shapes = candidates.map((density) => shapeIn(ts, file, table, density, leftOnHead))
  const kept = (shape: TableShape) =>
    shape.parts.reduce((count, part) => count + ('className' in part.classes ? tokens(part.classes.className).length : 0), 0)
  const fitting = shapes.filter((shape) => shape.blocked.length === 0).sort((a, b) => kept(a) - kept(b))
  return fitting[0] ?? shapes[0] ?? { table, blocked: ["its classes are no density's"], parts: [] }
}

/** The table read as one density: its parts as that density's, or why they are not. */
function shapeIn(ts: typeof TS, file: TS.SourceFile, table: Element, density: Density, leftOnHead: boolean): TableShape {
  const shape: TableShape = { table, density, blocked: [], parts: [] }
  const block = (why: string) => {
    if (!shape.blocked.includes(why)) shape.blocked.push(why)
  }
  const tag = (element: Element) => tagOf(ts, element, file)
  const read = (element: Element) => readClasses(ts, file, element)
  /** A part planned: its classes fitted to the density's, or why they do not. */
  const plan = (
    element: Element,
    component: PartPlan['component'],
    base: string,
    what: string,
    props: string[] = [],
    allowed: readonly string[] = [],
    classes: Read = read(element),
  ) => {
    if (classes.kind === 'opaque') {
      // What the density gives nothing to keeps what it writes, whatever it is.
      if (tokens(base).length) return block(WORDS_ONLY)
      return void shape.parts.push({ element, component, props, classes: { kind: 'kept' } })
    }
    const fit = carried(base, classes.kind === 'none' ? '' : classes.text, allowed)
    if ('changes' in fit) return block(`${what} whose classes are not the density's (${fit.changes.join(' ')})`)
    shape.parts.push({
      element,
      component,
      props,
      classes:
        classes.kind === 'none'
          ? { kind: 'none' }
          : classes.kind === 'words'
            ? { kind: 'words', attribute: classes.attribute, className: fit.className }
            : { kind: 'call', attribute: classes.attribute, call: classes.call, first: classes.first, className: fit.className },
    })
  }

  const recipe: TableRecipe = TABLE_DENSITY[density]
  // A Table says where its text starts; the head said it for this one, to the same effect (startsLeftOnHead).
  plan(table, 'Table', recipe.table, 'a table', density === 'regular' ? [] : [`density="${density}"`], leftOnHead ? ['text-left'] : [])

  /** A row's cells, each a header cell or a cell of the density. */
  const cells = (row: Element, part: 'head' | 'body' | 'foot') => {
    const slots = slotsOf(ts, row)
    const last = slots[slots.length - 1]
    childrenOf(
      ts,
      row,
      (cell) => {
        const name = tag(cell)
        if (name !== 'th' && name !== 'td') return block(`a cell drawn by something else than a <th> or a <td> (<${name}>)`)
        const classes = read(cell)
        const header = name === 'th'
        const base = header ? recipe.headerCell : recipe.cell
        const figures = tokens(header ? recipe.headerCellNumeric : recipe.cellNumeric)
        const has = new Set(classes.kind === 'none' || classes.kind === 'opaque' ? [] : tokens(classes.text))
        const numeric = figures.length > 0 && figures.every((token) => has.has(token))
        const full = [base, numeric ? figures.join(' ') : header ? recipe.headerCellPlain : ''].filter(Boolean).join(' ')
        // The last cell of a row has no room on its right in a Table (last:pr-0): by hand, it was written without it.
        const room = tokens(base).filter((token) => /^pr-/.test(token))
        const allowed = ['last:pr-0', ...(cell === last ? room : [])]
        plan(cell, header ? 'TableHeaderCell' : 'TableCell', full, `a ${part === 'head' ? 'heading' : 'cell'}`, numeric ? ['numeric'] : [], allowed, classes)
      },
      () => block('words between its cells'),
    )
  }
  /** A head's, a body's or a foot's rows: a foot's are set apart by the foot's own line, not by a row's. */
  const rows = (section: Element, part: 'head' | 'body' | 'foot') => {
    childrenOf(
      ts,
      section,
      (row) => {
        const name = tag(row)
        if (name !== 'tr') return block(`a row drawn by something else than a <tr> (<${name}>)`)
        plan(row, 'TableRow', part === 'head' ? recipe.headRow : part === 'body' ? recipe.row : '', 'a row')
        cells(row, part)
      },
      () => block('words between its rows'),
    )
  }

  let bodies = 0
  childrenOf(
    ts,
    table,
    (section) => {
      const name = tag(section)
      if (name === 'caption') return
      if (name === 'thead') {
        plan(section, 'TableHead', recipe.head, 'a head')
        return rows(section, 'head')
      }
      if (name === 'tbody') {
        bodies += 1
        plan(section, 'TableBody', recipe.body, 'a body')
        return rows(section, 'body')
      }
      if (name === 'tfoot') {
        plan(section, 'TableFoot', recipe.foot, 'a foot')
        return rows(section, 'foot')
      }
      block(name === 'tr' ? 'rows outside a <tbody>' : `a <${name}> in it`)
    },
    () => block('words outside its cells'),
  )
  if (!bodies) block('no <tbody>')

  frameOf(ts, file, table, shape, block)
  return shape
}

const SCROLLS_SIDEWAYS = new Set(tokens(TABLE_FRAME))

/** The `div` around the table, where all it does is let it scroll sideways. */
function frameOf(ts: typeof TS, file: TS.SourceFile, table: Element, shape: TableShape, block: (why: string) => void): void {
  const parent = table.parent
  if (!ts.isJsxElement(parent) || tagOf(ts, parent, file) !== 'div') return
  const classes = classesOf(ts, parent, file)
  if (classes.kind === 'expression' && slotsOf(ts, parent).length === 1) return block("its frame's classes are built by an expression")
  const given = classes.kind === 'words' ? tokens(classes.text) : []
  const scrollsDown = given.some((token) => /^(?:[a-z-]+:)*(?:overflow-y-|overflow-(?:auto|scroll)$|max-h-)/.test(token))
  // A Table of capped height (maxHeight) draws it, its headings staying in sight: a change one sees, left to a person.
  if (scrollsDown) return block('it stands in a frame that scrolls down: a Table with maxHeight draws it, its headings staying in sight')
  if (!given.includes('overflow-x-auto')) return
  // The frame is the div's whole purpose where it holds the table alone and is given its classes alone.
  const alone = slotsOf(ts, parent).length === 1 && attributesOf(ts, parent).length === 1 && !spreads(ts, parent)
  if (!alone) return block('its frame holds or is given more than the table and its classes')
  const rest = given.filter((token) => !SCROLLS_SIDEWAYS.has(token)).join(' ')
  const fit = carried(TABLE_FRAME, classes.kind === 'words' ? classes.text : '', [...SCROLLS_SIDEWAYS])
  if ('changes' in fit) return block(`its frame's classes are not a Table's frame's (${fit.changes.join(' ')})`)
  shape.frame = { element: parent, wrapperClassName: rest }
}

/** A grid of tiles written by hand in KpiGrid's classes: the columns it is for, and the classes it keeps. */
export interface GridShape {
  element: Element
  columns: keyof typeof KPI_GRID_COLUMNS
  className: string
  /** Why it cannot be rewritten as it is. */
  blocked: string[]
}

const GRID = tokens(KPI_GRID)
const TILES = new Set(['KpiTile', 'StatCard'])

/** A `div` whose classes are KpiGrid's for a number of columns; nothing where they are not. */
export function gridOf(ts: typeof TS, file: TS.SourceFile, element: Element): GridShape | undefined {
  if (tagOf(ts, element, file) !== 'div') return undefined
  const classes = classesOf(ts, element, file)
  if (classes.kind !== 'words') return undefined
  const given = tokens(classes.text)
  if (!GRID.every((token) => given.includes(token))) return undefined
  const cols = new Set(given.filter((token) => /^(?:[a-z0-9-]+:)*grid-cols-/.test(token)))
  const found = (Object.keys(KPI_GRID_COLUMNS) as unknown as (keyof typeof KPI_GRID_COLUMNS)[])
    .map((columns) => Number(columns) as keyof typeof KPI_GRID_COLUMNS)
    .find((columns) => same(cols, new Set(tokens(KPI_GRID_COLUMNS[columns]))))
  if (!found) return undefined
  // Two columns of anything is no grid of tiles by its classes alone: it is one where a tile stands in it.
  if (found === 2) {
    let tiles = false
    childrenOf(ts, element, (child) => {
      if (TILES.has(tagOf(ts, child, file))) tiles = true
    })
    if (!tiles) return undefined
  }
  const fit = carried(`${KPI_GRID} ${KPI_GRID_COLUMNS[found]}`, classes.text)
  const blocked: string[] = []
  if ('changes' in fit) blocked.push(`its classes are not a KpiGrid's (${fit.changes.join(' ')})`)
  if (attributesOf(ts, element).length !== 1 || spreads(ts, element)) blocked.push('it is given more than its classes, which a KpiGrid does not take')
  return { element, columns: found, className: 'className' in fit ? fit.className : '', blocked }
}
