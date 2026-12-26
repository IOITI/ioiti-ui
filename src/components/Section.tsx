import type { ReactNode } from 'react'

import { SECTION_ICON, SECTION_SIZE } from '../lib/recipes.js'
import { cn } from '../lib/utils.js'
import { Region } from './Region.js'
import { SectionContext, sizeWithin, under, useSectionPlace } from './section-context.js'

/** The props of `Section`. */
export interface SectionProps {
  /** An anchor a link can lead to (`#changes`). */
  id?: string
  /** Its title: a heading one level under the title of what holds it. */
  title: ReactNode
  /** A line under its title: what it holds, where it comes from. */
  description?: ReactNode
  /** What it is about, as an icon of lucide-react (`<ShieldCheck />`), beside its title: every part of a place, or none. */
  icon?: ReactNode
  /** At the end of its title's line: a quiet link, a small outline button. */
  action?: ReactNode
  /** The classes of its `<section>`. */
  className?: string
  /** What it holds. */
  children?: ReactNode
}

/**
 * A part of a sheet, a dialog or a panel, under its title: larger than the text, in a sheet or a dialog with a bar
 * beside it, or its icon; a step smaller than a panel's title in a panel; a line between two parts. Its heading is one
 * level under the title of what holds it (an h3 in a sheet, an h4 in a part of one). A page's sections are Panels.
 */
export function Section({ id, title, description, icon, action, className, children }: SectionProps) {
  const { level, size } = useSectionPlace()
  const recipe = SECTION_SIZE[size]
  const Heading = `h${level}` as const
  const words = (
    <>
      <Heading className={cn('text-balance break-words font-semibold text-foreground', recipe.title, icon && recipe.icon.title)}>{title}</Heading>
      {description && (
        <p className={cn('text-pretty text-muted-foreground', recipe.description, icon && recipe.icon.description)}>{description}</p>
      )}
    </>
  )
  return (
    <section id={id} data-slot="section" className={cn('min-w-0', recipe.rule, className)}>
      <header className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2">
        {icon ? (
          // Beside the title at the top of a long description; centred on a title alone.
          <div className={cn('flex min-w-0 gap-3', description ? 'items-start' : 'items-center')}>
            <span aria-hidden className={cn(SECTION_ICON, recipe.icon.tile, description && recipe.icon.beside)}>
              {icon}
            </span>
            <div className="min-w-0">{words}</div>
          </div>
        ) : (
          <div className={cn('min-w-0', recipe.head)}>{words}</div>
        )}
        {action && (
          <div
            className={cn(
              'flex shrink-0 items-center gap-2',
              icon ? (description ? recipe.icon.action : recipe.icon.actionAlone) : recipe.action,
            )}
          >
            {action}
          </div>
        )}
      </header>
      {children !== undefined && children !== null && (
        <div className={recipe.body}>
          <SectionContext.Provider value={under(level, sizeWithin(size))}>
            <Region>{children}</Region>
          </SectionContext.Provider>
        </div>
      )}
    </section>
  )
}
