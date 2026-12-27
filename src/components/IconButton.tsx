import { cloneElement, isValidElement, useState } from 'react'
import type { ComponentProps, ReactNode } from 'react'

import { FADES_IN, PRESSABLE } from '../lib/recipes.js'
import { cn } from '../lib/utils.js'
import { Hint } from './Hint.js'
import { useOwnKey } from './shortcut-registry.js'

/** The props of `IconButton`. */
export interface IconButtonProps extends Omit<ComponentProps<'button'>, 'children' | 'aria-label'> {
  /** What it does, in words: an icon alone says nothing to a screen reader. */
  label: string
  /** An icon of lucide-react, as an element: `<Search />`. */
  icon: ReactNode
  /**
   * Shown on hover, keyboard focus and a tap (a Hint, under it). On a disabled button, why it is disabled:
   * the hint is then carried by a wrapper the keyboard and the pointer still reach.
   */
  hint?: ReactNode
  /**
   * A key that presses it, as a `Button`'s: `r`, `left`, `mod+enter`. Heard while it can be pressed, said with its name,
   * listed by `ShortcutsDialog`, shown at its corner while Alt is held.
   */
  shortcut?: string
}

/** A button that is an icon alone, as the top bar's: square, quiet until hovered. */
export function IconButton({ label, icon, hint, shortcut, className, type = 'button', ref, ...props }: IconButtonProps) {
  const own = useOwnKey(shortcut, ref)
  // An icon that becomes another one (play, pause) fades in; the one drawn first is simply there.
  const kind = isValidElement(icon) ? icon.type : null
  const [last, setLast] = useState({ kind, times: 0 })
  if (last.kind !== kind) setLast({ kind, times: last.times + 1 })
  const button = (
    <button
      ref={own}
      type={type}
      aria-label={label}
      className={cn(
        // The top bar's icon buttons' look (ThemeToggle's, LookPicker's, the bell's): quiet until hovered, giving a little.
        `${PRESSABLE} grid size-9 shrink-0 place-items-center rounded-lg text-muted-foreground transition-[color,background-color,scale] hover:bg-surface-hover hover:text-foreground focus-ring [&>svg]:size-[18px]`,
        className,
      )}
      {...props}
    >
      {last.times > 0 && isValidElement<{ className?: string }>(icon) ? cloneElement(icon, { key: last.times, className: cn(icon.props.className, FADES_IN) }) : icon}
    </button>
  )
  // Its Hint kept while it says nothing (`hint=""`: a Popover silences its trigger's while open): drawn without it, the
  // button would be another one, and the focus given back to it as the popover closes lost with it.
  return hint !== undefined ? (
    // A disabled button takes neither the focus nor the pointer: its hint would never show.
    <Hint content={hint} side="bottom" wrap={Boolean(props.disabled)}>
      {button}
    </Hint>
  ) : (
    button
  )
}
