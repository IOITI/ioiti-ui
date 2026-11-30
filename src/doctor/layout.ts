// What an application's page lays out by hand that the package draws: a bar of controls in a FilterBar's classes,
// parts side by side in Columns', a page that stands itself in the column the shell already gives. Read from the
// classes the components draw (src/lib/recipes.ts), so that what is found is what they would draw.
import type * as TS from 'typescript'

import { COLUMNS_GRID, COLUMNS_LAYOUT, FILTER_BAR, PAGE_STACK } from '../lib/recipes.js'
import { attributeName, attributesOf, childrenOf, classesOf, spreads, tagOf, tokens, wordOf } from './jsx.js'
import type { Element } from './jsx.js'
import { carried } from './table.js'

/** The controls a bar holds: an element of a form, a link, or one of the package's controls. */
const CONTROLS = new Set([
  'button',
  'select',
  'input',
  'label',
  'a',
  'Button',
  'IconButton',
  'ButtonLink',
  'Tabs',
  'Select',
  'SelectMenu',
  'MultiSelect',
  'Combobox',
  'Input',
  'Field',
  'SegmentedControl',
  'DateRangeFilter',
  'DateRangePicker',
  'DatePicker',
  'ExportButton',
  'Switch',
  'Checkbox',
  'TimeRangePicker',
  'SearchInput',
])

const same = (a: readonly string[], b: readonly string[]) => a.length === b.length && a.every((token) => b.includes(token))

/** A bar of controls written by hand, read against FilterBar's classes. */
export interface BarShape {
  element: Element
  align: 'center' | 'end'
  /** What a group of it is named, where it is one (`role="group"` and `aria-label`). */
  label?: string
  className: string
  blocked: string[]
}

/** A `div` whose classes are a FilterBar's without an end, holding a control; nothing where it is not. */
export function filterBarOf(ts: typeof TS, file: TS.SourceFile, element: Element): BarShape | undefined {
  if (tagOf(ts, element, file) !== 'div') return undefined
  const classes = classesOf(ts, element, file)
  if (classes.kind !== 'words') return undefined
  const given = tokens(classes.text)
  // A bar pushed apart (`justify-between`) holds its start and its end in groups of their own: not this shape.
  if (given.some((token) => /^(?:[a-z0-9-]+:)*(?:justify-|grid)/.test(token))) return undefined
  const align = (['center', 'end'] as const).find((each) => tokens(FILTER_BAR[each]).every((token) => given.includes(token)))
  if (!align) return undefined
  let holds = false
  childrenOf(ts, element, (child) => {
    if (CONTROLS.has(tagOf(ts, child, file))) holds = true
  })
  if (!holds) return undefined

  const blocked: string[] = []
  const fit = carried(FILTER_BAR[align], classes.text)
  if ('changes' in fit) blocked.push(`its classes are not a FilterBar's (${fit.changes.join(' ')})`)
  let label: string | undefined
  for (const attribute of attributesOf(ts, element)) {
    const name = attributeName(attribute, file)
    if (name === 'className' || name === 'key') continue
    if (name === 'role' && wordOf(ts, attribute) === 'group') continue
    if (name === 'aria-label' && wordOf(ts, attribute) !== undefined) {
      label = wordOf(ts, attribute)
      continue
    }
    blocked.push(`it is given ${name}, which a FilterBar does not take`)
  }
  const role = attributesOf(ts, element).find((attribute) => attributeName(attribute, file) === 'role')
  if (role && label === undefined) blocked.push('it is a group with no name of words, which a FilterBar names by label')
  if (label !== undefined && !role) blocked.push('it is named without being a group, which a FilterBar named is')
  if (spreads(ts, element)) blocked.push('it is given props by a spread, which a FilterBar does not take')
  return { element, align, ...(label === undefined ? {} : { label }), className: 'className' in fit ? fit.className : '', blocked }
}

/** Parts side by side written by hand, read against Columns' classes. */
export interface ColumnsShape {
  element: Element
  layout: keyof typeof COLUMNS_LAYOUT
  from: 'md' | 'lg' | 'xl'
  compact: boolean
  className: string
  blocked: string[]
}

/** A `div` whose classes are Columns', for one of its layouts from one breakpoint; nothing where they are not. */
export function columnsOf(ts: typeof TS, file: TS.SourceFile, element: Element): ColumnsShape | undefined {
  if (tagOf(ts, element, file) !== 'div') return undefined
  const classes = classesOf(ts, element, file)
  if (classes.kind !== 'words') return undefined
  const given = tokens(classes.text)
  const compact = tokens(COLUMNS_GRID.compact).every((token) => given.includes(token))
  if (!compact && !tokens(COLUMNS_GRID.page).every((token) => given.includes(token))) return undefined
  const cols = given.filter((token) => /^(?:[a-z0-9-]+:)*grid-cols-/.test(token))
  let found: { layout: keyof typeof COLUMNS_LAYOUT; from: 'md' | 'lg' | 'xl' } | undefined
  for (const layout of Object.keys(COLUMNS_LAYOUT) as (keyof typeof COLUMNS_LAYOUT)[]) {
    for (const from of ['md', 'lg', 'xl'] as const) {
      if (same(cols, [COLUMNS_LAYOUT[layout][from]])) found = { layout, from }
    }
  }
  if (!found) return undefined
  const base = `${COLUMNS_GRID[compact ? 'compact' : 'page']} ${COLUMNS_LAYOUT[found.layout][found.from]}`
  const fit = carried(base, classes.text)
  const blocked: string[] = []
  if ('changes' in fit) blocked.push(`its classes are not Columns' (${fit.changes.join(' ')})`)
  if (attributesOf(ts, element).some((attribute) => !['className', 'key'].includes(attributeName(attribute, file))) || spreads(ts, element)) {
    blocked.push('it is given more than its classes, which Columns does not take')
  }
  return { element, ...found, compact, className: 'className' in fit ? fit.className : '', blocked }
}

const STACKS = [tokens(PAGE_STACK), ['space-y-6']]

/**
 * The element a page draws first, where its classes are the shell's own column (`flex flex-col gap-6`, `space-y-6`):
 * a page whose function's name ends in Page, returning it.
 */
export function pageStackOf(ts: typeof TS, file: TS.SourceFile, element: Element): boolean {
  const classes = classesOf(ts, element, file)
  if (classes.kind !== 'words' || !STACKS.some((stack) => same(tokens(classes.text), stack))) return false
  let node: TS.Node = element.parent
  while (ts.isParenthesizedExpression(node)) node = node.parent
  const returned = ts.isReturnStatement(node) || ts.isArrowFunction(node)
  if (!returned) return false
  let scope: TS.Node | undefined = node
  while (scope && !ts.isFunctionDeclaration(scope) && !ts.isArrowFunction(scope) && !ts.isFunctionExpression(scope)) scope = scope.parent
  if (!scope) return false
  const name = ts.isFunctionDeclaration(scope)
    ? scope.name?.text
    : ts.isVariableDeclaration(scope.parent) && ts.isIdentifier(scope.parent.name)
      ? scope.parent.name.text
      : undefined
  return name !== undefined && /Page$/.test(name)
}
