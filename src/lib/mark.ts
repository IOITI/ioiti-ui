// The mark of what changed by itself: a row that came into a live list, the part of a page a link led to. An attribute set
// on the element as it is drawn, which motion.css draws and fades, and taken away after: never through React, which
// knows nothing of it and so leaves it where it is, as it would not a class.

/** How long a mark lasts, in milliseconds: held for nearly half of it, then faded (motion.css; a test holds the two together). */
export const MARK_MS = 2400

/** What a mark says: this row came, this part is where the link led. */
export type Mark = 'arrived' | 'landed'

const ATTRIBUTE: Record<Mark, string> = { arrived: 'data-arrived', landed: 'data-landed' }
const timers = new WeakMap<Element, ReturnType<typeof setTimeout>>()

/** Takes away the mark of *element*, if it has one. */
export function unmark(element: Element): void {
  clearTimeout(timers.get(element))
  timers.delete(element)
  for (const attribute of Object.values(ATTRIBUTE)) element.removeAttribute(attribute)
}

/** Marks *element* for a moment; from the start again if it was marked already. */
export function mark(element: Element, as: Mark): void {
  if (element.hasAttribute(ATTRIBUTE[as])) {
    unmark(element)
    // Drawn without it first: taken away and put back in one go, the mark would go on from where it was.
    element.getBoundingClientRect()
  }
  element.setAttribute(ATTRIBUTE[as], '')
  timers.set(
    element,
    setTimeout(() => unmark(element), MARK_MS),
  )
}
