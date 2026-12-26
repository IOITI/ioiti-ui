import { useRef } from 'react'
import type { ReactNode } from 'react'

import { cn } from '../lib/utils.js'
import { useDescribeError } from './error-context.js'
import { useRoomMade } from './region-context.js'
import { Unfold } from './Unfold.js'

/** The props of `EmptyText`. */
export interface EmptyTextProps {
  className?: string
  /** What it says: "No run yet." */
  children: ReactNode
}

/** What a list or a panel says when it has nothing to show: one line, centred, quiet. */
export function EmptyText({ className, children }: EmptyTextProps) {
  return <p className={cn('py-6 text-center text-sm text-muted-foreground', className)}>{children}</p>
}

/** The props of `ErrorText`. */
export interface ErrorTextProps {
  className?: string
  /**
   * Why the action failed: its error as it is (a mutation's `error`), or several (`[save.error, remove.error]`), the
   * first that is there said as the application says it (IoitiProvider's `describeError`). Nothing is shown while
   * there is none.
   */
  error?: unknown
  /** What went wrong, in the page's own words ("The run could not be stopped."): said instead of the error. */
  children?: ReactNode
}

/**
 * What went wrong with an action, where it was asked (under its button): read out at once. Given the action's
 * error, it shows only while there is one. What is around it makes room for it as it comes and goes, drawn under a
 * condition of the page's own too. A line of its own that may stand in a paragraph (a `<span>` shown as a block;
 * `className="inline"` for one inside a sentence).
 */
export function ErrorText({ className, children, ...given }: ErrorTextProps) {
  const describe = useDescribeError()
  // Given `error`, even empty: shown only while there is one.
  const watches = Object.hasOwn(given, 'error')
  const errors: readonly unknown[] = Array.isArray(given.error) ? given.error : [given.error]
  const error = errors.find((each) => each != null && each !== '')
  const look = cn('block text-sm text-negative', className)
  const said = children ?? (error === undefined ? null : describe(error))
  if (watches) {
    return (
      <Unfold as="span" role="alert" className={look}>
        {error !== undefined && said}
      </Unfold>
    )
  }
  return <Said className={look}>{said}</Said>
}

/** Drawn under a condition of the page's own: room is made for it all the same. */
function Said({ className, children }: { className: string; children: ReactNode }) {
  const line = useRef<HTMLSpanElement>(null)
  useRoomMade(line)
  return (
    <span ref={line} role="alert" className={cn(className, 'data-gliding:overflow-hidden')}>
      {children}
    </span>
  )
}
