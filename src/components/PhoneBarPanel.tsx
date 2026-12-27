import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'

import { PhoneBarContext, useHeldPanel } from './phone-bar-context.js'
import type { HeldPanel } from './phone-bar-context.js'
import { Region } from './Region.js'

/** The props of `PhoneBarPanel`. */
export interface PhoneBarPanelProps extends HeldPanel {
  open: boolean
  /** What stands in the bar's row while it is open: its name by default. */
  title?: ReactNode
  /** Between its title and its close button: what is done with the whole of it (Read all). */
  actions?: ReactNode
  /** What it holds, drawn while the bar holds it alone. */
  children: () => ReactNode
}

/**
 * What a control of a phone's bar opens, drawn in the bar (`phone-bar-context.ts`), which is its frame, its close button
 * and its keys: a dialog, the page behind it out of use. What it holds opens beside its own button, as in any dialog. Internal.
 */
export function PhoneBarPanel({ open, title, actions, children, ...panel }: PhoneBarPanelProps) {
  const place = useHeldPanel(open, panel)
  if (!place) return null
  return (
    <PhoneBarContext value={null}>
      {place.body && createPortal(<Region>{children()}</Region>, place.body)}
      {place.row &&
        createPortal(
          <>
            <div className="min-w-0 flex-1 truncate pl-3.5 text-sm font-semibold">{title ?? panel.label}</div>
            {actions}
          </>,
          place.row,
        )}
    </PhoneBarContext>
  )
}
