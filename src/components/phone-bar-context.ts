// The bar of a phone (AppShell's `phoneBar`), told to what is drawn in it. There is one thing at the foot of a phone, so
// what a control of the bar opens (the states, the notifications, a live figure) opens in the bar itself, which grows to
// hold it, where it floats beside its button in the top bar. PhoneBarPanel draws it.
import { createContext, useContext, useEffect, useId, useLayoutEffect, useRef } from 'react'

/** What the bar holds, once grown. */
export interface HeldPanel {
  /** Its name for a screen reader, the bar's own while it holds it. */
  label: string
  /** The name of its close button. */
  closeLabel: string
  /** Asked to close: by Escape, its close button, a press on the page, a swipe down, another page. */
  onClose: () => void
}

/** The bar, to what opens in it. */
export interface PhoneBarPlace {
  /** Opens the bar on a panel, in place of the one it held, which is asked to close; gives what lets it go. */
  hold: (key: string, panel: HeldPanel) => () => void
  /** Whose panel it is drawn holding: kept while it closes. */
  held: string | null
  /** Where that panel is drawn, and its title, in the bar's own row. */
  body: HTMLElement | null
  row: HTMLElement | null
}

/**
 * The bar a control is drawn in, its menu included; null anywhere else: in the top bar, in the page, in a panel the bar
 * holds, where a control opens beside its own button.
 */
export const PhoneBarContext = createContext<PhoneBarPlace | null>(null)

/** Whether a control is drawn in the bar of a phone. */
export const useInPhoneBar = (): boolean => useContext(PhoneBarContext) !== null

/** Opens the bar on a panel while *open*, and gives where to draw it: null outside the bar, and while it holds another. */
export function useHeldPanel(open: boolean, panel: HeldPanel): Pick<PhoneBarPlace, 'body' | 'row'> | null {
  const bar = useContext(PhoneBarContext)
  const key = useId()
  const close = useRef(panel.onClose)
  useEffect(() => {
    close.current = panel.onClose
  })
  const hold = bar?.hold
  const { label, closeLabel } = panel
  // Before the page is painted: the panel is there from the first frame the bar grows.
  useLayoutEffect(() => {
    if (!open || !hold) return
    return hold(key, { label, closeLabel, onClose: () => close.current() })
  }, [open, hold, key, label, closeLabel])
  return bar && bar.held === key ? { body: bar.body, row: bar.row } : null
}
