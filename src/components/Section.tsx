import type { ReactNode } from 'react'

import { SECTION_RULE, SECTION_TITLE } from '../lib/recipes.js'
import { cn } from '../lib/utils.js'
import { SectionContext, under, useSectionPlace } from './section-context.js'

/** The props of `Section`. */
export interface SectionProps {
  /** An anchor a link can lead to (`#changes`). */
  id?: string
  /** Its title: a heading one level under the title of what holds it. */
  title: ReactNode
  /** A line under its title: what it holds, where it comes from. */
  description?: ReactNode
  /** At the end of its title's line: a quiet link, a small outline button. */
  action?: ReactNode
  /** The classes of its `<section>`. */
  className?: string
  /** What it holds. */
  children?: ReactNode
}

/**
 * A part of a sheet, a dialog or a panel, under its title: a step above the text in a sheet or a dialog, a panel's
 * title's size in a panel; a line between two parts. Its heading is one level under the title of what holds it (an h3
 * in a sheet, an h4 in a part of one). A page's sections are Panels.
 */
export function Section({ id, title, description, action, className, children }: SectionProps) {
  const { level, compact } = useSectionPlace()
  const Heading = `h${level}` as const
  return (
    <section id={id} data-slot="section" className={cn('min-w-0', SECTION_RULE, className)}>
      <header className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2">
        <div className="min-w-0">
          <Heading className={compact ? SECTION_TITLE.compact : SECTION_TITLE.regular}>{title}</Heading>
          {description && (
            <p className={cn('mt-1 text-pretty text-muted-foreground', compact ? 'text-xs' : 'text-sm')}>{description}</p>
          )}
        </div>
        {action && <div className="flex shrink-0 items-center gap-2">{action}</div>}
      </header>
      {children !== undefined && children !== null && (
        <div className="mt-3">
          <SectionContext.Provider value={under(level)}>{children}</SectionContext.Provider>
        </div>
      )}
    </section>
  )
}
