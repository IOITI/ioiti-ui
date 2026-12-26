import { useRef, useState } from 'react'
import type { ReactNode } from 'react'

import { cn } from '../lib/utils.js'
import type { Crumb } from '../shell/navigation.js'
import { useOpenedName, usePageName, useTabTitle } from '../shell/page-trail-context.js'
import { FADES_IN, GLIDES, SECTION, SECTION_SIZE } from '../lib/recipes.js'
import { useMessages } from './locale-context.js'
import { PanelBodyContext } from './panel-body-context.js'
import { Region } from './Region.js'
import { SectionContext, under } from './section-context.js'
import { Skeleton } from './ui/skeleton.js'

/** The props of `Panel`. */
export interface PanelProps {
  /** An anchor a link can lead to (`#trades`). */
  id?: string
  title?: ReactNode
  description?: ReactNode
  action?: ReactNode
  /**
   * A bar beside its title and its description, as beside a Section's in a sheet: in ink, or in the accent's colour. For
   * the panel a page is about, or for every panel of it.
   * @default false
   */
  bar?: boolean
  className?: string
  bodyClassName?: string
  /**
   * `compact`: its body starts close under the header, for a list or a table whose first row is the content.
   * @default 'regular'
   */
  density?: 'regular' | 'compact'
  children: ReactNode
}

/** A panel stands on the page as a Section does in a sheet: the same title, description and action. */
const HEADER = SECTION_SIZE.sheet

/**
 * The card every section of a page sits in. Same surface as the EasyUI data table. Its title is a Section's in a sheet,
 * well above the text it heads; the frame sets it apart, a `bar` beside its title if asked for. Never wider than the
 * place it is given: in a grid's column or a row, what it holds (a line that does not wrap, a wide table)
 * is laid out in its width, cut short or scrolled in its own frame, rather than widening the column.
 */
export function Panel({ id, title, description, action, bar = false, className, bodyClassName, density = 'regular', children }: PanelProps) {
  const body = useRef<HTMLDivElement>(null)
  return (
    <section
      id={id}
      className={cn(
        SECTION, 'min-w-0 text-foreground glass-edge',
        className,
      )}
    >
      {(title || action) && (
        <header className="flex flex-wrap items-start justify-between gap-3 px-5 pt-5">
          <div className={cn('min-w-0', bar && title && HEADER.head)}>
            {title && <h2 className={cn('text-balance break-words font-semibold', HEADER.title)}>{title}</h2>}
            {description && <p className={cn('text-pretty text-muted-foreground', HEADER.description)}>{description}</p>}
          </div>
          {action && <div className={cn('flex shrink-0 items-center gap-2', HEADER.action)}>{action}</div>}
        </header>
      )}
      {/* Its parts (Sections) under its title, a step smaller: never larger than what holds them. */}
      <SectionContext.Provider value={under(title ? 2 : 1, 'part')}>
        <PanelBodyContext value={body}>
          <div ref={body} className={cn('p-5', GLIDES, density === 'compact' && 'pt-2', bodyClassName)}>
            <Region>{children}</Region>
          </div>
        </PanelBodyContext>
      </SectionContext.Provider>
    </section>
  )
}

/** The props of `PanelInset`. */
export interface PanelInsetProps {
  className?: string
  children: ReactNode
}

/**
 * A box nested in a panel: a figure's detail, a note, a group of fields set apart. A shade off the panel;
 * under glass, a faint tint of it (--glass-raised), not a solid surface over the glass.
 */
export function PanelInset({ className, children }: PanelInsetProps) {
  return (
    <div className={cn('min-w-0 rounded-xl border border-border/60 bg-surface-raised/60 p-4 glass:border-[var(--glass-hairline)] glass:bg-[var(--glass-raised)]', className)}>
      {children}
    </div>
  )
}

/** The props of `PageHeader`. */
export interface PageHeaderProps {
  /**
   * Its heading. None while its record loads: the name of the row that led to it stands there meanwhile (a link whose
   * words are the name of its page: `TextLink variant="hover"`, or `data-page-name`), a skeleton where nothing said it.
   */
  title?: string
  /**
   * What the trail of the top bar and the browser's tab call the page, where it is deeper than its heading
   * says: a tab of a record, or a record of a tab, under the record's own header ("Exceptions", then
   * "List 42", under "Acme (1024)"). Its title by default.
   */
  name?: string
  description?: ReactNode
  actions?: ReactNode
  /**
   * For the trail of the top bar, on a page deeper than the menu: the pages
   * between its entry of the menu and itself (the order a line of it
   * belongs to). Its name is the page's own step.
   */
  parents?: Crumb[]
}

/**
 * The title of a page and what it does. On a page deeper than the menu, its
 * name (its title, unless it is given one) also ends the trail of the top
 * bar, which every page has, and names the browser's tab. The name of a row
 * that opens its page grows into its title, where both say the same words.
 */
export function PageHeader({ title: givenTitle, name, description, actions, parents }: PageHeaderProps) {
  const opened = useOpenedName()
  const words = useMessages().status
  const title = givenTitle ?? opened
  // Whether its skeleton was shown: the title then fades in over it, on the same line.
  const [waited, setWaited] = useState(title === undefined || title === null)
  if (!waited && (title === undefined || title === null)) setWaited(true)
  usePageName(name ?? title, parents)
  useTabTitle(name ?? title)

  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <h1 className="text-balance break-words text-2xl tracking-tight">
          {title !== undefined && title !== null ? (
            waited ? <span className={FADES_IN}>{title}</span> : title
          ) : (
            // As high as a line of it: nothing under it moves as its name comes.
            <span className="flex h-lh items-center">
              <span className="sr-only">{words.loading}</span>
              <Skeleton className="h-6 w-56 max-w-full rounded-lg" />
            </span>
          )}
        </h1>
        {description && <p className="mt-1 text-pretty text-sm text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  )
}
