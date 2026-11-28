// An application's JSX, read with its own TypeScript (the parser alone): an element's tag, an attribute, the classes it
// writes, and the elements a list of children draws first.
import type * as TS from 'typescript'

/** An element with children, or one that closes itself. */
export type Element = TS.JsxElement | TS.JsxSelfClosingElement

export const isElement = (ts: typeof TS, node: TS.Node): node is Element => ts.isJsxElement(node) || ts.isJsxSelfClosingElement(node)

/** Its opening tag: where its name and its attributes are. */
export const openingOf = (ts: typeof TS, element: Element) => (ts.isJsxElement(element) ? element.openingElement : element)

/** Its tag as the file writes it: `table`, `Button`, `motion.button`. */
export function tagOf(ts: typeof TS, element: Element, file: TS.SourceFile): string {
  return openingOf(ts, element).tagName.getText(file)
}

/** An element of HTML (or of framer-motion's, which draws one), not a component. */
export const isIntrinsic = (tag: string) => /^[a-z]/.test(tag) && (!tag.includes('.') || tag.startsWith('motion.'))

/** Its attributes that have a name (a spread has none). */
export function attributesOf(ts: typeof TS, element: Element): TS.JsxAttribute[] {
  return openingOf(ts, element).attributes.properties.filter((property): property is TS.JsxAttribute => ts.isJsxAttribute(property))
}

export const attributeName = (attribute: TS.JsxAttribute, file: TS.SourceFile) => attribute.name.getText(file)

export function attributeOf(ts: typeof TS, element: Element, name: string, file: TS.SourceFile): TS.JsxAttribute | undefined {
  return attributesOf(ts, element).find((attribute) => attributeName(attribute, file) === name)
}

/** Whether it spreads props onto itself: what it is given is then not all in sight. */
export function spreads(ts: typeof TS, element: Element): boolean {
  return openingOf(ts, element).attributes.properties.some((property) => ts.isJsxSpreadAttribute(property))
}

/** A word an attribute is given, where it is one: `"…"`, `{'…'}`, `` {`…`} `` without a value in it. */
export function wordOf(ts: typeof TS, attribute: TS.JsxAttribute): string | undefined {
  let given: TS.Node | undefined = attribute.initializer
  if (given && ts.isJsxExpression(given)) given = given.expression
  while (given && ts.isParenthesizedExpression(given)) given = given.expression
  return given && (ts.isStringLiteral(given) || ts.isNoSubstitutionTemplateLiteral(given)) ? given.text : undefined
}

/** The classes an element writes: none, plain words, or what an expression makes of them (a `cn(…)`, a condition). */
export type Classes =
  | { kind: 'none' }
  | { kind: 'words'; text: string; attribute: TS.JsxAttribute }
  | { kind: 'expression'; attribute: TS.JsxAttribute }

export function classesOf(ts: typeof TS, element: Element, file: TS.SourceFile): Classes {
  const attribute = attributeOf(ts, element, 'className', file)
  if (!attribute) return { kind: 'none' }
  const text = wordOf(ts, attribute)
  return text === undefined ? { kind: 'expression', attribute } : { kind: 'words', text, attribute }
}

/** A class string as its classes, in order. */
export const tokens = (text: string) => text.split(/\s+/).filter(Boolean)

/**
 * The elements a node draws first: each element met going down from it, a fragment opened, an expression followed
 * (a `.map(…)`'s callback, a condition's branches, a list), never past an element. `words` is told of text that
 * says something, which stands where an element would.
 */
export function drawnBy(ts: typeof TS, node: TS.Node, found: (element: Element) => void, words?: (text: TS.JsxText) => void): void {
  if (isElement(ts, node)) return found(node)
  if (ts.isJsxText(node)) {
    if (words && node.text.trim()) words(node)
    return
  }
  ts.forEachChild(node, (child) => drawnBy(ts, child, found, words))
}

/** What an element holds, drawn first: its children's elements. */
export function childrenOf(ts: typeof TS, element: Element, found: (child: Element) => void, words?: (text: TS.JsxText) => void): void {
  if (!ts.isJsxElement(element)) return
  for (const child of element.children) drawnBy(ts, child, found, words)
}

/** Its children that are there for sure, in order: elements and expressions, no blank between them. */
export function slotsOf(ts: typeof TS, element: Element): TS.JsxChild[] {
  if (!ts.isJsxElement(element)) return []
  return element.children.filter((child) => !(ts.isJsxText(child) && !child.text.trim()) && !(ts.isJsxExpression(child) && !child.expression))
}
