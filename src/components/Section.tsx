import type { ReactNode } from 'react'

import { SECTION_SIZE } from '../lib/recipes.js'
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
 * A part of a sheet, a dialog or a panel, under its title: larger than the text in a sheet or a dialog, with a bar
 * beside it; a panel's title's size in a panel; a line between two parts. Its heading is one level under the title of
 * what holds it (an h3 in a sheet, an h4 in a part of one). A page's sections are Panels.
 */
export function Section({ id, title, description, action, className, children }: SectionProps) {
  const { level, size } = useSectionPlace()
  const recipe = SECTION_SIZE[size]
  const Heading = `h${level}` as const
  return (
    <section id={id} data-slot="section" className={cn('min-w-0', recipe.rule, className)}>
      <header className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2">
        <div className={cn('min-w-0', recipe.head)}>
          <Heading className={cn('text-balance break-words font-semibold text-foreground', recipe.title)}>{title}</Heading>
          {description && <p className={cn('text-pretty text-muted-foreground', recipe.description)}>{description}</p>}
        </div>
        {action && <div className={cn('flex shrink-0 items-center gap-2', recipe.action)}>{action}</div>}
      </header>
      {children !== undefined && children !== null && (
        <div className={recipe.body}>
          {/* A part of a sheet's or a dialog's part is a step smaller, what is deeper a panel's title's size. */}
          <SectionContext.Provider value={under(level, size === 'sheet' || size === 'dialog' ? 'part' : 'panel')}>
            {children}
          </SectionContext.Provider>
        </div>
      )}
    </section>
  )
}
