import type { HTMLAttributes, ReactNode } from 'react'

import { Unfold } from './Unfold.js'

/** The props of `Fold`. */
export interface FoldProps extends HTMLAttributes<HTMLDivElement> {
  /** Whether it is shown: held by the page, which draws what opens it. */
  open: boolean
  /** What the button that opens it names (`aria-controls`). */
  id?: string
  /** What it holds, out of the page while it is folded. */
  children: ReactNode
}

/**
 * A part of a page shown or folded away by something that stands elsewhere: a button in a row of them, a switch, a choice.
 * What is below makes room for it. What opens it says so with `aria-expanded`. Where its summary is right above what it
 * holds, a `Disclosure` draws both.
 */
export function Fold({ open, children, ...box }: FoldProps) {
  return <Unfold {...box}>{open ? children : null}</Unfold>
}
