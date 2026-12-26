import { Lock } from 'lucide-react'
import type { ReactNode } from 'react'

import { Passage } from '../components/Passage.js'
import { Region } from '../components/Region.js'
import { ThemeToggle } from '../components/ThemeToggle.js'
import { Unfold } from '../components/Unfold.js'
import { cn } from '../lib/utils.js'
import { useWay } from '../lib/way.js'
import { useTabTitle } from './page-trail-context.js'
import { SECTION } from '../lib/recipes.js'

/** The props of `AuthLayout`. */
export interface AuthLayoutProps {
  /** The heading: the application's name. */
  title: string
  /** What signing in asks for. */
  description?: ReactNode
  /**
   * The application's mark, above the heading in place of the tile and its icon. The heading names the
   * application: a picture that says the name again says nothing more (`alt=""`).
   */
  logo?: ReactNode
  /** In the tile above the heading: a lock by default. Not drawn with a `logo`. */
  icon?: ReactNode
  /**
   * Above the form: what the last attempt came to, or what to do first, as an `Alert` ("This Gitea account is
   * not linked to an account here: sign in with your password, then link it from your profile").
   */
  notice?: ReactNode
  /** Under the form, apart from it at the foot of the card: help, a way further ("Need an account? Ask an administrator."). */
  footer?: ReactNode
  /** The theme can be chosen before signing in: this page is the first one seen. */
  themeToggle?: boolean
  /** The tab's title; the heading by default. */
  tabTitle?: string
  /** Classes of the page, which fills the window (`min-h-dvh`); drawn in a box of a page (a demo): `min-h-full`. */
  className?: string
  /**
   * Which of its steps the form is, where signing in takes several (a password, then a code): the first is 0. Another one
   * comes from its side as the one before it goes, and the card glides to its height.
   */
  step?: number
  /** The form. */
  children: ReactNode
}

/** The steps a sign-in may have, in their order. */
const STEPS = Array.from({ length: 10 }, (_, index) => index as number | undefined)

/**
 * The page of a sign-in, outside the shell: one card in the middle of the screen. The application's mark (or a
 * lock) above its name, a notice above the form, help at the card's foot.
 */
export function AuthLayout({ title, description, logo, icon, notice, footer, themeToggle = true, tabTitle, className, step, children }: AuthLayoutProps) {
  const way = useWay(step, STEPS)
  useTabTitle(tabTitle ?? title)
  return (
    <main className={cn('relative grid min-h-dvh place-items-center p-6', className)}>
      {themeToggle && <ThemeToggle className="absolute right-4 top-4" />}
      <div className={cn(SECTION, "w-full max-w-sm p-8 shadow-elevated")}>
        <div className="mb-6 flex flex-col gap-1.5">
          {logo ? (
            <div className="mb-3 flex">{logo}</div>
          ) : (
            <div className="mb-3 grid size-10 place-items-center rounded-xl border border-border bg-surface-raised">
              {icon ?? <Lock className="size-4 text-foreground" aria-hidden />}
            </div>
          )}
          <h1 className="text-balance break-words text-xl font-semibold tracking-tight">{title}</h1>
          {description && <p className="text-pretty text-sm text-muted-foreground">{description}</p>}
        </div>
        {/* Gone with its notice: an Alert dismissed leaves no room above the form. */}
        <Unfold className="mb-5 empty:hidden">{notice}</Unfold>
        <Region>
          {step === undefined ? (
            children
          ) : (
            <Passage of={step} way={way}>
              {children}
            </Passage>
          )}
        </Region>
        {footer && <div className="mt-6 border-t border-border/70 pt-5 text-sm text-muted-foreground">{footer}</div>}
      </div>
    </main>
  )
}
