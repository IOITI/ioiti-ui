// One file of an application, read for what it wrote by hand that the package has: a table in a Table's classes, a
// grid of tiles in a KpiGrid's, a title where a Hint says it; and what may be the package's (a list of terms, buttons
// pressed one at a time, a colour in a class without its other theme's beside it, a query's states given one by one,
// an earlier answer dimmed by hand, an action's error drawn by hand, a page standing itself in a column of its own, a part that jumps open under a button),
// said as advice; a bar of controls in a FilterBar's classes and parts side by side in Columns', as drift. Read with the application's
// TypeScript, the parser alone; nothing is changed here.
import type * as TS from 'typescript'

import { attributeName, attributeOf, attributesOf, isElement, isIntrinsic, slotsOf, tagOf, wordOf } from './jsx.js'
import type { Element } from './jsx.js'
import { HEX_IN_CLASS, PALETTE_STEP, WHITE_OR_BLACK } from './patterns.js'
import { columnsOf, filterBarOf, pageStackOf } from './layout.js'
import { gridOf, shapeOf } from './table.js'

export type RuleId =
  | 'raw-table'
  | 'kpi-grid'
  | 'title'
  | 'raw-colour'
  | 'raw-dl'
  | 'pressed-group'
  | 'query-props'
  | 'dimmed-by-hand'
  | 'error-by-hand'
  | 'filter-bar'
  | 'columns'
  | 'page-stack'
  | 'fold-by-hand'

/** A rule: whether what it finds is the package's for sure (drift) or may be (advice), and the guide's file about it. */
export interface Rule {
  kind: 'drift' | 'advice'
  /** What it finds, in a few words. */
  finds: string
  /** The component's file of the guide to read (`components/<Name>.md`). */
  read: string
}

export const RULES: Record<RuleId, Rule> = {
  'raw-table': { kind: 'drift', finds: 'a table written by hand', read: 'components/Table.md' },
  'kpi-grid': { kind: 'drift', finds: 'a grid of tiles written by hand', read: 'components/KpiTile.md' },
  title: { kind: 'drift', finds: 'a title where a Hint says it', read: 'components/Hint.md' },
  'raw-colour': { kind: 'advice', finds: 'a colour of its own in a class, without its other theme\'s beside it', read: 'AGENTS.md' },
  'raw-dl': { kind: 'advice', finds: 'terms and their values written by hand', read: 'components/DescriptionList.md' },
  'pressed-group': { kind: 'advice', finds: 'buttons pressed one at a time', read: 'components/SegmentedControl.md' },
  'query-props': { kind: 'advice', finds: "a query's states given to QueryState one by one", read: 'components/QueryState.md' },
  'dimmed-by-hand': { kind: 'advice', finds: 'an earlier answer dimmed by hand', read: 'components/QueryState.md' },
  'error-by-hand': { kind: 'advice', finds: "an action's error drawn by hand", read: 'components/EmptyText.md' },
  'filter-bar': { kind: 'drift', finds: 'a bar of controls written by hand', read: 'components/FilterBar.md' },
  columns: { kind: 'drift', finds: 'parts side by side written by hand', read: 'components/Columns.md' },
  'page-stack': { kind: 'advice', finds: 'a page standing itself in the column the shell gives', read: 'components/Columns.md' },
  'fold-by-hand': { kind: 'advice', finds: 'a part that jumps open under a button', read: 'components/Fold.md' },
}

export interface Finding {
  rule: RuleId
  line: number
  text: string
  /** Whether `doctor --fix` rewrites it. */
  fixable?: boolean
}

/** The package's entries a file imports names from. */
const PACKAGE = /^ioiti-ui(?:\/(?:react-router|code|react-query))?$/
/** A line that says what follows is by hand on purpose. */
const BY_HAND = /ioiti-ui:\s*by hand/
/** The package's controls that pass a `title` on to their element. */
const CONTROLS = new Set(['Button', 'IconButton', 'ButtonLink'])
/** Elements whose `title` is what HTML asks of them: an abbreviation's meaning, a frame's name. */
const TITLED = new Set(['abbr', 'iframe', 'svg', 'title'])
/** What a query's state is read from, by hand: `orders.isPending`, `orders.error`, `!!orders.data`, `Boolean(orders.data)`. */
const STATE_OF = { isPending: /^([\w$.]+)\.isPending$/, error: /^([\w$.]+)\.error$/ }
/** An earlier answer dimmed by hand: `query.isPlaceholderData && 'opacity-60'`. */
const DIMMED = /isPlaceholderData[\s\S]*opacity-\d|opacity-\d[\s\S]*isPlaceholderData/
/** An action's error written out: `{save.error.message}`, `{save.error?.message}`. */
const ERROR_SAID = /\berror\??\.message\b/

const COLOURS = [PALETTE_STEP, WHITE_OR_BLACK, HEX_IN_CLASS]
/** What a class colours, its variants aside: `hover:bg-` of `dark:hover:bg-neutral-800`. */
const colours = (token: string) => {
  const variants = token.split(':')
  const utility = (variants.pop() ?? '').match(/^[a-z]+-/)?.[0] ?? ''
  return { dark: variants.includes('dark'), what: `${variants.filter((variant) => variant !== 'dark').join(':')}:${utility}` }
}

/**
 * The classes of a string that name a colour of their own and stand alone: a colour with its dark value beside it
 * (`text-neutral-600 dark:text-neutral-400`) has its two values, as the design asks; one without has one theme.
 */
export function alone(text: string): string[] {
  const named = [...new Set(text.split(/\s+/))].filter((token) => COLOURS.some((pattern) => pattern.test(token)))
  return named.filter((token) => {
    const { dark, what } = colours(token)
    return !named.some((other) => colours(other).what === what && colours(other).dark !== dark)
  })
}

export const scriptKind = (ts: typeof TS, fileName: string) =>
  /\.tsx$/.test(fileName) ? ts.ScriptKind.TSX : /\.jsx$/.test(fileName) ? ts.ScriptKind.JSX : /\.[cm]?js$/.test(fileName) ? ts.ScriptKind.JS : ts.ScriptKind.TS

export const parse = (ts: typeof TS, fileName: string, source: string) =>
  ts.createSourceFile(fileName, source, ts.ScriptTarget.Latest, true, scriptKind(ts, fileName))

/** What a file names of the package, by the name it gives each here (`import { Button as B }`: B → Button). */
export function importedFrom(ts: typeof TS, file: TS.SourceFile): Map<string, string> {
  const names = new Map<string, string>()
  for (const statement of file.statements) {
    if (!ts.isImportDeclaration(statement) || !ts.isStringLiteral(statement.moduleSpecifier) || !PACKAGE.test(statement.moduleSpecifier.text)) continue
    const bindings = statement.importClause?.namedBindings
    if (bindings && ts.isNamedImports(bindings)) for (const element of bindings.elements) names.set(element.name.text, (element.propertyName ?? element.name).text)
  }
  return names
}

/** The file `fileName`, whose text is `source`, read with `ts`: what it wrote by hand, in the order of its lines. */
export function examine(ts: typeof TS, fileName: string, source: string): Finding[] {
  const file = parse(ts, fileName, source)
  const lines = source.split('\n')
  const lineOf = (node: TS.Node) => file.getLineAndCharacterOfPosition(node.getStart(file)).line + 1
  const imported = importedFrom(ts, file)
  const found: Finding[] = []
  const coloured = new Set<string>()
  const say = (node: TS.Node, rule: RuleId, text: string, fixable?: boolean) => {
    const line = lineOf(node)
    // Said to be by hand on purpose, on its line or the one above.
    if (BY_HAND.test(lines[line - 1] ?? '') || BY_HAND.test(lines[line - 2] ?? '')) return
    found.push({ rule, line, text, ...(fixable === undefined ? {} : { fixable }) })
  }

  const pressed = (element: Element) => Boolean(attributeOf(ts, element, 'aria-pressed', file))
  /** How many buttons pressed one at a time an element holds, itself aside: a list of them counts for several. */
  const pressedIn = (element: Element): number => {
    let count = 0
    for (const slot of slotsOf(ts, element)) {
      const listed = ts.isJsxExpression(slot) && /\.map\s*\(/.test(slot.getText(file))
      const within = (node: TS.Node): boolean => {
        if (isElement(ts, node) && pressed(node)) return true
        // A button in its hint, or in a fragment: one level down, no further.
        if (isElement(ts, node)) return slotsOf(ts, node).length === 1 && slotsOf(ts, node).some((child) => isElement(ts, child) && pressed(child))
        let any = false
        ts.forEachChild(node, (child) => {
          if (within(child)) any = true
        })
        return any
      }
      if (within(slot)) count += listed ? 2 : 1
    }
    return count
  }

  /** What the buttons of the file say they open (`aria-expanded={open}`): but a layer's, which says so (`aria-haspopup`). */
  const unfolds = new Set<string>()
  const readUnfolds = (node: TS.Node): void => {
    if (isElement(ts, node) && !attributeOf(ts, node, 'aria-haspopup', file)) {
      const value = attributeOf(ts, node, 'aria-expanded', file)?.initializer
      if (value && ts.isJsxExpression(value) && value.expression) unfolds.add(value.expression.getText(file))
    }
    ts.forEachChild(node, readUnfolds)
  }
  readUnfolds(file)
  /** What `{open && <div>…</div>}` or `{open ? <div>…</div> : null}` shows, where a button of the file opens it; a row, or what floats, is no fold. */
  const jumpsOpen = (node: TS.JsxExpression): boolean => {
    const shown = node.expression
    if (!shown || ts.isJsxAttribute(node.parent)) return false
    const [when, then] =
      ts.isBinaryExpression(shown) && shown.operatorToken.kind === ts.SyntaxKind.AmpersandAmpersandToken
        ? [shown.left, shown.right]
        : ts.isConditionalExpression(shown) && shown.whenFalse.kind === ts.SyntaxKind.NullKeyword
          ? [shown.condition, shown.whenTrue]
          : []
    if (!when || !then || !unfolds.has(when.getText(file))) return false
    const element = ts.isParenthesizedExpression(then) ? then.expression : then
    if (!isElement(ts, element) || !isIntrinsic(tagOf(ts, element, file)) || /^(tr|td|th|tbody|li|option)$/.test(tagOf(ts, element, file))) return false
    return !/\b(absolute|fixed)\b/.test(attributeOf(ts, element, 'className', file)?.getText(file) ?? '')
  }

  const visit = (node: TS.Node): void => {
    if (isElement(ts, node)) {
      const tag = tagOf(ts, node, file)
      if (tag === 'table') {
        const shape = shapeOf(ts, file, node)
        const fixable = Boolean(shape.density) && shape.blocked.length === 0
        say(
          node,
          'raw-table',
          shape.density
            ? `a table written by hand in the classes of Table's ${shape.density} density: <Table${shape.density === 'regular' ? '' : ` density="${shape.density}"`}> draws it${fixable ? ' (--fix writes it)' : ` (left by --fix: ${shape.blocked[0]})`}`
            : 'a table written by hand: a Table (or a DataTable, to search, sort or page through it) draws it and scrolls it in its own frame',
          fixable,
        )
      } else if (tag === 'dl') {
        say(node, 'raw-dl', 'terms and their values written by hand: a DescriptionList, where one of its layouts draws them')
      }
      const grid = gridOf(ts, file, node)
      if (grid) {
        const fixable = grid.blocked.length === 0
        say(
          node,
          'kpi-grid',
          `a grid written by hand in the classes of a KpiGrid: <KpiGrid${grid.columns === 4 ? '' : ` columns={${grid.columns}}`}> draws it${fixable ? ' (--fix writes it)' : ` (left by --fix: ${grid.blocked[0]})`}`,
          fixable,
        )
      }
      const bar = filterBarOf(ts, file, node)
      if (bar) {
        const fixable = bar.blocked.length === 0
        const props = [bar.align === 'end' ? ' align="end"' : '', bar.label === undefined ? '' : ` label="${bar.label}"`].join('')
        say(node, 'filter-bar', `a bar of controls written by hand in a FilterBar's classes: <FilterBar${props}> draws it${fixable ? ' (--fix writes it)' : ` (left by --fix: ${bar.blocked[0]})`}`, fixable)
      }
      const columns = columnsOf(ts, file, node)
      if (columns) {
        const fixable = columns.blocked.length === 0
        const props = [
          columns.layout === 'halves' ? '' : ` layout="${columns.layout}"`,
          columns.from === 'lg' ? '' : ` from="${columns.from}"`,
          columns.compact ? ' density="compact"' : '',
        ].join('')
        say(node, 'columns', `parts side by side written by hand in Columns' classes: <Columns${props}> draws them${fixable ? ' (--fix writes it)' : ` (left by --fix: ${columns.blocked[0]})`}`, fixable)
      }
      if (pageStackOf(ts, file, node)) {
        say(node, 'page-stack', 'a page standing itself in a column of its own: the shell stands its parts one under the other already, at the same gap; a fragment does (<>…</>)')
      }
      const control = isIntrinsic(tag) ? !TITLED.has(tag) : CONTROLS.has(imported.get(tag) ?? '')
      if (control) {
        for (const attribute of attributesOf(ts, node)) {
          if (attributeName(attribute, file) === 'title') say(attribute, 'title', `a title on a <${tag}>: a Hint says it on hover, on focus and on a tap, and to a screen reader`)
        }
      }
      if (imported.get(tag) === 'QueryState') {
        const given = (name: string) => {
          const attribute = attributeOf(ts, node, name, file)
          const value = attribute?.initializer && ts.isJsxExpression(attribute.initializer) ? attribute.initializer.expression : undefined
          return value?.getText(file)
        }
        const pending = STATE_OF.isPending.exec(given('isPending') ?? '')?.[1]
        const failure = STATE_OF.error.exec(given('error') ?? '')?.[1]
        if (pending && pending === failure && !attributeOf(ts, node, 'query', file)) {
          say(node, 'query-props', `a query's states given to QueryState one by one: query={${pending}} reads them, dims its earlier answer while the next comes, and hands its data to children given as a function`)
        }
      }
      const role = attributeOf(ts, node, 'role', file)
      // An element of its own said at once, or the package's Alert's description: one finding for one error.
      const alert = (isIntrinsic(tag) && role !== undefined && wordOf(ts, role) === 'alert') || imported.get(tag) === 'AlertDescription'
      if (alert && ERROR_SAID.test(node.getText(file))) {
        say(node, 'error-by-hand', "an action's error drawn by hand: <ErrorText error={…} /> under its button (several: an array), or the error given as it is to ConfirmAction, said as IoitiProvider's describeError says it")
      }
      const group = pressedIn(node)
      if (group >= 2) {
        say(node, 'pressed-group', 'buttons pressed one at a time (aria-pressed): a SegmentedControl, where they are two to five choices of one value')
      }
    } else if (ts.isJsxAttribute(node) && attributeName(node, file) === 'className' && DIMMED.test(node.getText(file))) {
      say(node, 'dimmed-by-hand', 'an earlier answer dimmed by hand: QueryState given the query dims it while the next comes, and says it busy (aria-busy)')
    }
    if (ts.isJsxExpression(node) && jumpsOpen(node)) {
      say(node, 'fold-by-hand', 'a part that jumps open under a button (aria-expanded): <Fold open={…}> unfolds it, what is below making room')
    }
    if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node) || ts.isTemplateHead(node) || ts.isTemplateMiddle(node) || ts.isTemplateTail(node)) {
      const line = lineOf(node)
      const fresh = alone(node.text).filter((colour) => !coloured.has(`${line}:${colour}`))
      for (const colour of fresh) coloured.add(`${line}:${colour}`)
      if (fresh.length && !(ts.isStringLiteral(node) && ts.isImportDeclaration(node.parent))) {
        say(node, 'raw-colour', `a colour of its own in a class (${fresh.join(', ')}), without its other theme's beside it: a token of the design has both`)
      }
    }
    ts.forEachChild(node, visit)
  }
  visit(file)
  return found.sort((a, b) => a.line - b.line)
}
