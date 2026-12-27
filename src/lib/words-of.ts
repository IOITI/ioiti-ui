// What an element is called on screen, as a screen reader hears it: a field's label said around a control, a button's name in
// the list of shortcuts.

/** The words of an element, those hidden from a screen reader (`aria-hidden`: a required field's star) or kept out of sight left out. */
export function wordsOf(element: Element): string {
  return Array.from(element.childNodes, (node) => {
    if (node.nodeType === Node.TEXT_NODE) return node.textContent ?? ''
    if (!(node instanceof Element) || node.getAttribute('aria-hidden') === 'true') return ''
    return (node as Partial<HTMLElement>).style?.visibility === 'hidden' ? '' : wordsOf(node)
  }).join('')
}

/** Several of them, as one line. */
export const lineOf = (elements: Element[]): string => elements.map(wordsOf).join(' ').replace(/\s+/g, ' ').trim()

/** What a control is called: by what names it, its label, or its own words. */
export function nameOf(control: Element): string {
  const named = (control.getAttribute('aria-labelledby')?.split(/\s+/) ?? []).flatMap((id) => document.getElementById(id) ?? [])
  return lineOf(named) || control.getAttribute('aria-label')?.trim() || lineOf([control])
}
