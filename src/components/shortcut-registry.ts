import { createContext, useContext, useEffect, useImperativeHandle, useRef } from 'react'
import type { Ref, RefObject } from 'react'

import { devWarn } from '../lib/dev.js'

// What a shortcut is registered in, apart from what hears it (shortcuts-context.ts): a button with a key of its own takes the
// registry from IoitiProvider, and one drawn alone weighs what it did.

export interface Shortcut {
  keys: string
  /** What it does, in words: listed by ShortcutsDialog. Without it, it works and is not listed; a control's is its own words. */
  description?: string
  /** The heading it is listed under: "Navigation", "Orders". */
  group?: string
  /** Heard while text is typed too (a field, an editor): keys with ⌘ or Ctrl always are. */
  allowInInputs?: boolean
  /** Its action; `null` for a shortcut listed and heard by someone else (a component's own ⌘B). */
  handler: ((event: KeyboardEvent) => void) | null
  /**
   * The layer it opens (a drawer, a dialog): heard while that layer is the one open, which its keys then close, as they
   * opened it. Every other shortcut waits while a dialog is open, but those of the controls in it.
   */
  layer?: () => Element | null | undefined
  /** The control it presses: heard while it can be pressed, in the dialog that holds it too, and shown beside it. */
  control?: HTMLElement
}

/** A shortcut as it is registered, told from another by its number. */
export interface Registered extends Shortcut {
  id: number
}

export interface ShortcutRegistry {
  register: (shortcut: Shortcut) => () => void
  subscribe: (listener: () => void) => () => void
  /** The shortcuts registered, in the order they were. The same array until one comes or goes. */
  list: () => readonly Registered[]
  /** Those of a control that a key pressed now would press. */
  answering: () => (Registered & { control: HTMLElement })[]
}

/** The application's (IoitiProvider's), or none around it. */
export const ShortcutsContext = createContext<ShortcutRegistry | null>(null)

/**
 * A control with a key of its own (`shortcut`), which presses it while it is there: the ref to give it, the one it was given
 * served by it. *drawn* tells one element from another, where the control may be drawn as either.
 */
export function useOwnKey<T extends HTMLElement>(keys: string | undefined, ref: Ref<T> | undefined, drawn?: unknown): RefObject<T | null> {
  const registry = useContext(ShortcutsContext)
  const held = useRef<T>(null)
  // oxlint-disable-next-line react-hooks/exhaustive-deps -- another element drawn is another one given
  useImperativeHandle(ref, () => held.current as T, [drawn])
  useEffect(() => {
    const control = held.current
    if (!keys || !control) return
    if (!registry) return devWarn('shortcut-alone', keys)
    return registry.register({ keys, control, handler: () => control.click() })
  }, [registry, keys, drawn])
  return held
}
