import { ArrowRight } from 'lucide-react'
import type { ReactNode } from 'react'

import { cn } from '../lib/utils.js'
import { keysOf } from '../lib/room.js'
import { useMessages } from './locale-context.js'
import { Room } from './Room.js'

export interface Change {
  /** What changes: a setting, a field. */
  label: ReactNode
  /** Its value before; none for what is added. */
  before?: ReactNode
  /** Its value after; none for what is removed. */
  after?: ReactNode
  /** Why, or what it does. */
  note?: ReactNode
}

export interface ChangeGroup {
  title: ReactNode
  changes: Change[]
}

/** The props of `ChangeList`. */
export interface ChangeListProps {
  /** The changes, or `groups` of them under their titles. */
  changes?: Change[]
  groups?: ChangeGroup[]
  /** The list's name for a screen reader: "Changes to apply". */
  label?: string
  /** The values as figures: digits of one width. */
  numeric?: boolean
  className?: string
}

function Row({ change, numeric }: { change: Change; numeric: boolean }) {
  const words = useMessages().table
  const added = change.before === undefined || change.before === null
  const removed = change.after === undefined || change.after === null
  return (
    <li className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5 py-2">
      <span className="min-w-0 text-text-secondary">{change.label}</span>
      <span className={cn('ml-auto inline-flex flex-wrap items-baseline justify-end gap-x-2', numeric && 'tabular-nums')}>
        {added ? (
          <span className="text-xs text-muted-foreground">{words.changeNew}</span>
        ) : (
          <del className="text-muted-foreground decoration-muted-foreground">
            <span className="sr-only">{words.changeFrom} </span>
            {change.before}
          </del>
        )}
        <ArrowRight aria-hidden className="size-3.5 shrink-0 self-center text-muted-foreground" />
        {removed ? (
          <span className="text-muted-foreground">{words.changeRemoved}</span>
        ) : (
          <ins className="font-medium text-foreground no-underline">
            <span className="sr-only">{words.changeTo} </span>
            {change.after}
          </ins>
        )}
      </span>
      {change.note && <p className="w-full text-xs text-muted-foreground">{change.note}</p>}
    </li>
  )
}

/** Changes told by what changes: one made, or taken back, and the others make room for it. */
function Changes({ changes, numeric, label, className }: { changes: Change[]; numeric: boolean; label?: string; className: string }) {
  const keys = keysOf(changes.map((change) => change.label))
  return (
    <Room as="ul" aria-label={label} className={className}>
      {changes.map((change, index) => (
        <Row key={keys[index]} change={change} numeric={numeric} />
      ))}
    </Room>
  )
}

/**
 * What changes, each from its value before to its value after: a configuration about to be applied, a
 * record edited, a run compared with the last. Screen readers hear "from … to …", in the provider's language.
 */
export function ChangeList({ changes = [], groups, label, numeric = false, className }: ChangeListProps) {
  if (groups) {
    return (
      <div aria-label={label} role={label ? 'group' : undefined} className={cn('flex flex-col gap-4 text-sm', className)}>
        {groups.map((group, index) => (
          <section key={index}>
            <h4 className="mb-1 text-xs font-medium text-text-secondary">{group.title}</h4>
            <Changes changes={group.changes} numeric={numeric} className="divide-y divide-border/40" />
          </section>
        ))}
      </div>
    )
  }
  return (
    <Changes changes={changes} numeric={numeric} label={label} className={cn('divide-y divide-border/40 text-sm', className)} />
  )
}
