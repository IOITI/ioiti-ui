export const isElement = (ts, node) => ts.isJsxElement(node) || ts.isJsxSelfClosingElement(node);
/** Its opening tag: where its name and its attributes are. */
export const openingOf = (ts, element) => (ts.isJsxElement(element) ? element.openingElement : element);
/** Its tag as the file writes it: `table`, `Button`, `motion.button`. */
export function tagOf(ts, element, file) {
    return openingOf(ts, element).tagName.getText(file);
}
/** An element of HTML (or of framer-motion's, which draws one), not a component. */
export const isIntrinsic = (tag) => /^[a-z]/.test(tag) && (!tag.includes('.') || tag.startsWith('motion.'));
/** Its attributes that have a name (a spread has none). */
export function attributesOf(ts, element) {
    return openingOf(ts, element).attributes.properties.filter((property) => ts.isJsxAttribute(property));
}
export const attributeName = (attribute, file) => attribute.name.getText(file);
export function attributeOf(ts, element, name, file) {
    return attributesOf(ts, element).find((attribute) => attributeName(attribute, file) === name);
}
/** Whether it spreads props onto itself: what it is given is then not all in sight. */
export function spreads(ts, element) {
    return openingOf(ts, element).attributes.properties.some((property) => ts.isJsxSpreadAttribute(property));
}
/** A word an attribute is given, where it is one: `"…"`, `{'…'}`, `` {`…`} `` without a value in it. */
export function wordOf(ts, attribute) {
    let given = attribute.initializer;
    if (given && ts.isJsxExpression(given))
        given = given.expression;
    while (given && ts.isParenthesizedExpression(given))
        given = given.expression;
    return given && (ts.isStringLiteral(given) || ts.isNoSubstitutionTemplateLiteral(given)) ? given.text : undefined;
}
export function classesOf(ts, element, file) {
    const attribute = attributeOf(ts, element, 'className', file);
    if (!attribute)
        return { kind: 'none' };
    const text = wordOf(ts, attribute);
    return text === undefined ? { kind: 'expression', attribute } : { kind: 'words', text, attribute };
}
/** A class string as its classes, in order. */
export const tokens = (text) => text.split(/\s+/).filter(Boolean);
/**
 * The elements a node draws first: each element met going down from it, a fragment opened, an expression followed
 * (a `.map(…)`'s callback, a condition's branches, a list), never past an element. `words` is told of text that
 * says something, which stands where an element would.
 */
export function drawnBy(ts, node, found, words) {
    if (isElement(ts, node))
        return found(node);
    if (ts.isJsxText(node)) {
        if (words && node.text.trim())
            words(node);
        return;
    }
    ts.forEachChild(node, (child) => drawnBy(ts, child, found, words));
}
/** What an element holds, drawn first: its children's elements. */
export function childrenOf(ts, element, found, words) {
    if (!ts.isJsxElement(element))
        return;
    for (const child of element.children)
        drawnBy(ts, child, found, words);
}
/** Its children that are there for sure, in order: elements and expressions, no blank between them. */
export function slotsOf(ts, element) {
    if (!ts.isJsxElement(element))
        return [];
    return element.children.filter((child) => !(ts.isJsxText(child) && !child.text.trim()) && !(ts.isJsxExpression(child) && !child.expression));
}
