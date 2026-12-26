import { Check, CircleQuestionMark, Minus, TriangleAlert, X } from 'lucide-react'
import { useLayoutEffect, useRef, useState } from 'react'
import type { ComponentType, ReactNode } from 'react'

import type { HealthStatus } from '../lib/health.js'
import { PRESSABLE, SECTION } from '../lib/recipes.js'
import { topologyLine, topologyRows } from '../lib/topology.js'
import type { TopologyBox } from '../lib/topology.js'
import { cn } from '../lib/utils.js'
import { useMessages } from './locale-context.js'
import { StatusBadge } from './status.js'

/** One thing of a TopologyMap: a server, a database, what they all go through. */
export interface TopologyNode {
  id: string
  name: string
  /** Drawn before its name. */
  icon?: ReactNode
  status: HealthStatus
  /** Its state in the application's own word ("Leads", "Ready"); the provider's language's by default ("Up"). */
  statusLabel?: string
  /** What else it says, a line each: short. */
  details?: ReactNode[]
  /** The row it stands in, from the top (0 by default); those of one row stand side by side, in the order given. */
  row?: number
}

/** What goes from one node of a TopologyMap to another. */
export interface TopologyLink {
  from: string
  to: string
  status: HealthStatus
  /** Its state in the application's own word; the provider's language's by default ("Up"). */
  statusLabel?: string
  /** What it says of itself: a delay, a rate ("9 ms"). */
  label?: string
  /** What goes along it goes one way: an arrow at its end. */
  directed?: boolean
}

/** The props of `TopologyMap`. */
export interface TopologyMapProps {
  /** What it shows, a card each, two or three a row. */
  nodes: TopologyNode[]
  /** What goes between them; a link to a node that is not there is left out. */
  links: TopologyLink[]
  /** What it is the map of ("The servers of the shop"): its name for a screen reader. */
  label: string
  /** The node chosen, whose details the page shows. */
  value?: string | null
  /** Makes each node a button; given the node pressed. */
  onChange?: (id: string) => void
  /** Added to its outermost element. */
  className?: string
}

// The tones keep their colours, in every accent.
const LINE: Record<HealthStatus, string> = {
  ok: 'text-positive',
  warning: 'text-warning',
  down: 'text-negative',
  unknown: 'text-muted-foreground',
  disabled: 'text-muted-foreground',
}

// A line that carries nothing is broken too, whoever cannot tell its colour.
const DASH: Record<HealthStatus, string | undefined> = { ok: undefined, warning: undefined, down: '3 6', unknown: '3 6', disabled: '3 6' }

const ICON: Record<HealthStatus, ComponentType<{ className?: string }>> = {
  ok: Check,
  warning: TriangleAlert,
  down: X,
  unknown: CircleQuestionMark,
  disabled: Minus,
}

// Under this width, in pixels, the cards stand one under the other and the links are a list.
const ROOM = 560

/**
 * What runs, and how each part reaches the others: servers and the copies between them, sites, what they all go
 * through. Each node is a card with its state in a word; each link a line in its tone, with what it says of itself.
 * Where there is no room the cards stand one under the other, and the links are a list under them, which a screen reader
 * reads everywhere.
 */
export function TopologyMap({ nodes, links, label, value, onChange, className }: TopologyMapProps) {
  const words = useMessages().layout
  const map = useRef<HTMLDivElement>(null)
  const cards = useRef(new Map<string, HTMLElement>())
  const [drawn, setDrawn] = useState<{ width: number; height: number; boxes: Map<string, TopologyBox> } | null>(null)
  const rows = topologyRows(nodes)
  const wide = drawn !== null && drawn.width >= ROOM

  // Where the cards stand is the stylesheet's to say: the lines follow it.
  const places = nodes.map((node) => `${node.id}@${node.row ?? 0}`).join(' ')
  useLayoutEffect(() => {
    const root = map.current
    if (!root) return
    const measure = () => {
      const from = root.getBoundingClientRect()
      const boxes = new Map<string, TopologyBox>()
      for (const [id, card] of cards.current) {
        const box = card.getBoundingClientRect()
        boxes.set(id, { x: box.left - from.left, y: box.top - from.top, width: box.width, height: box.height })
      }
      setDrawn({ width: from.width, height: from.height, boxes })
    }
    measure()
    if (typeof ResizeObserver === 'undefined') return
    const watched = new ResizeObserver(measure)
    watched.observe(root)
    for (const card of cards.current.values()) watched.observe(card)
    return () => watched.disconnect()
  }, [places, wide])

  const nameOf = (id: string) => nodes.find((node) => node.id === id)?.name ?? id
  const kept = links.filter((link) => nodes.some((node) => node.id === link.from) && nodes.some((node) => node.id === link.to))
  const lines = wide
    ? kept.flatMap((link) => {
        const from = drawn.boxes.get(link.from)
        const to = drawn.boxes.get(link.to)
        const line = from && to && topologyLine(from, to)
        return line ? [{ link, line }] : []
      })
    : []

  return (
    <section aria-label={label} className={cn('min-w-0', className)}>
      <div ref={map} className="relative">
        {wide && (
          <svg aria-hidden className="pointer-events-none absolute inset-0 size-full overflow-visible">
            {lines.map(({ link, line }) => (
              <g key={`${link.from} ${link.to}`} className={cn('transition-colors duration-300 ease-soft', LINE[link.status])}>
                <line
                  x1={line.x1}
                  y1={line.y1}
                  x2={line.x2}
                  y2={line.y2}
                  stroke="currentColor"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeDasharray={DASH[link.status]}
                />
                {link.directed && (
                  <path
                    d="M-9 -5L1 0L-9 5Z"
                    fill="currentColor"
                    transform={`translate(${line.x2} ${line.y2}) rotate(${(Math.atan2(line.y2 - line.y1, line.x2 - line.x1) * 180) / Math.PI})`}
                  />
                )}
              </g>
            ))}
          </svg>
        )}
        <div className={cn('relative flex flex-col', wide ? 'gap-20' : 'gap-3')}>
          {rows.map((row) => (
            <ul key={row[0].row ?? 0} className={cn('flex', wide ? 'justify-around gap-36' : 'flex-col gap-3')}>
              {row.map((node) => (
                <li key={node.id} className={cn('min-w-0', wide && 'w-60')}>
                  <NodeCard
                    node={node}
                    chosen={value === node.id}
                    onChange={onChange}
                    place={(card) => {
                      if (card) cards.current.set(node.id, card)
                      else cards.current.delete(node.id)
                    }}
                  />
                </li>
              ))}
            </ul>
          ))}
        </div>
        {lines.map(({ link, line }) => (
          <span
            key={`${link.from} ${link.to}`}
            aria-hidden
            style={{ left: line.middle.x, top: line.middle.y }}
            className="absolute flex max-w-32 -translate-x-1/2 -translate-y-1/2 items-center gap-1.5 rounded-md border border-border bg-surface px-2 py-1 text-xs tabular-nums text-foreground"
          >
            <LinkIcon status={link.status} />
            <span className="min-w-0">{link.label ?? link.statusLabel}</span>
          </span>
        ))}
      </div>
      {kept.length > 0 && (
        <ul aria-label={words.topologyLinks} className={wide ? 'sr-only' : 'mt-4 divide-y divide-border/40 text-sm'}>
          {kept.map((link) => (
            <li key={`${link.from} ${link.to}`} className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 py-2">
              <span>
                {words.topologyLink({ from: nameOf(link.from), to: nameOf(link.to) })}
                {link.label && <span className="text-muted-foreground"> · {link.label}</span>}
              </span>
              <StatusBadge status={link.status} label={link.statusLabel} />
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

function LinkIcon({ status }: { status: HealthStatus }) {
  const Icon = ICON[status]
  return <Icon className={cn('size-3.5 shrink-0', LINE[status])} />
}

function NodeCard({
  node,
  chosen,
  onChange,
  place,
}: {
  node: TopologyNode
  chosen: boolean
  onChange?: (id: string) => void
  place: (card: HTMLElement | null) => void
}) {
  const inside = (
    <>
      <span className="flex items-center justify-between gap-2">
        <span className="flex min-w-0 items-center gap-2 font-medium [&>svg]:size-4 [&>svg]:shrink-0">
          {node.icon}
          <span className="truncate">{node.name}</span>
        </span>
        <StatusBadge status={node.status} label={node.statusLabel} />
      </span>
      {node.details?.map((detail, index) => (
        <span key={index} className="mt-1 block text-xs tabular-nums text-muted-foreground">
          {detail}
        </span>
      ))}
    </>
  )
  const card = cn(SECTION, 'block w-full bg-surface p-3 text-left text-sm dark:bg-surface')
  if (!onChange) {
    return (
      <div ref={place} className={card}>
        {inside}
      </div>
    )
  }
  return (
    <button
      ref={place}
      type="button"
      aria-pressed={chosen}
      onClick={() => onChange(node.id)}
      className={cn(card, PRESSABLE, 'hover:bg-surface-hover', chosen && 'border-foreground accent:border-brand')}
    >
      {inside}
    </button>
  )
}
