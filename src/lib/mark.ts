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

/** Marks *element* for a moment; from the start again if it was marked already. *How* is its attribute's value (motion.css). */
export function mark(element: Element, as: Mark, how = ''): void {
  if (element.hasAttribute(ATTRIBUTE[as])) {
    unmark(element)
    // Drawn without it first: taken away and put back in one go, the mark would go on from where it was.
    element.getBoundingClientRect()
  }
  // Led to a row that has just come: it has both, and one end for the two, the last one's.
  clearTimeout(timers.get(element))
  element.setAttribute(ATTRIBUTE[as], how)
  timers.set(
    element,
    setTimeout(() => unmark(element), MARK_MS),
  )
}

/**
 * Marks *element* at once, or as the page is looked at again where its tab is hidden: what came meanwhile is what one
 * comes back to see. Gives what stops the wait.
 */
export function markOnceSeen(element: Element, as: Mark, how = ''): () => void {
  if (!document.hidden) {
    mark(element, as, how)
    return () => {}
  }
  const seen = () => {
    if (document.hidden) return
    document.removeEventListener('visibilitychange', seen)
    mark(element, as, how)
  }
  document.addEventListener('visibilitychange', seen)
  return () => document.removeEventListener('visibilitychange', seen)
}
