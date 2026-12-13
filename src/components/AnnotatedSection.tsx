import type { ReactNode } from 'react'

import { SECTION_BESIDE, SECTION_SIZE } from '../lib/recipes.js'
import { cn } from '../lib/utils.js'
import { SectionContext, sizeWithin, under, useSectionPlace } from './section-context.js'

/** The props of `AnnotatedSection`. */
export interface AnnotatedSectionProps {
  /** An anchor a link can lead to (`#notifications`). */
  id?: string
  /** Its title: a heading one level under the title of what holds it. */
  title: ReactNode
  /** Under its title: what is set or read beside it, and why. */
  description?: ReactNode
  /** Under its description: a quiet link, a small outline button. */
  action?: ReactNode
  /** The classes of its `<section>`. */
  className?: string
  /** What it holds, beside its title. */
  children?: ReactNode
}

/**
 * A part of a page, a panel or a sheet whose title and description stand beside what it holds: settings and what each
 * group of them does, the parts of a wide record. One under the other where there is no room for both (a phone, a narrow
 * sheet). Its heading, and the line between two parts, are a Section's: the two go together.
 */
export function AnnotatedSection({ id, title, description, action, className, children }: AnnotatedSectionProps) {
  const { level, size } = useSectionPlace()
  // Beside what it holds, its title needs no more than a step above the text; in a panel, the panel's title's size.
  const recipe = SECTION_SIZE[size === 'panel' ? 'panel' : 'part']
  const Heading = `h${level}` as const
  return (
    <section id={id} data-slot="section" className={cn('min-w-0', SECTION_BESIDE.root, SECTION_SIZE[size].rule, className)}>
      <header className={SECTION_BESIDE.head}>
        <Heading className={cn('text-balance break-words font-semibold text-foreground', recipe.title)}>{title}</Heading>
        {description && <p className={cn('text-pretty text-muted-foreground', recipe.description)}>{description}</p>}
        {action && <div className="mt-2 flex flex-wrap items-center gap-2">{action}</div>}
      </header>
      {children !== undefined && children !== null && (
        <div className={cn(SECTION_BESIDE.body, size !== 'panel' && SECTION_BESIDE.line)}>
          <SectionContext.Provider value={under(level, sizeWithin(size))}>{children}</SectionContext.Provider>
        </div>
      )}
    </section>
  )
}
