// Whether a focus is one to be seen: brought by the keys, not put by a script in what a press opened. The browser says it
// (`:focus-visible`), but Safari before 27 hears no press on what a button holds, as its icon, and calls the focus that comes
// after it one to be seen. So what was used last is heard too, from the first: what a press opens is drawn after it. Internal.

let pointed = false

if (typeof window !== 'undefined') {
  const options = { capture: true, passive: true }
  window.addEventListener('pointerdown', () => void (pointed = true), options)
  window.addEventListener('keydown', () => void (pointed = false), options)
}

/** Whether *element* has a focus to be seen. */
export const isFocusSeen = (element: Element): boolean => !pointed && element.matches(':focus-visible')
