import { AnimatePresence, motion } from 'framer-motion'
import type { ReactNode } from 'react'

import { changeTone } from '../lib/change.js'
import type { GoodWhen } from '../lib/change.js'
import { HALF_GONE } from '../lib/crossing.js'
import { motionTransitions } from '../lib/motion-tokens.js'
import { TONE_TEXT } from '../lib/recipes.js'
import { cn } from '../lib/utils.js'
import type { Moved } from './since-seen.js'

interface UnderFigureProps {
  /** By how much the figure changed while one was away; null at rest. */
  moved: Moved | null
  /** Which way is good news, where the figure's changes have a tone: they are said without one otherwise. */
  goodWhen?: GoodWhen | false
  /** The classes of the line, which lay out what it holds. */
  className?: string
  /** The line there is at rest; none, and what is said stands where it would be. */
  children?: ReactNode
}

/**
 * The line under a tile's figure, which says for a moment by how much the figure changed while one was away: over it, so that
 * nothing around moves. Its box is what holds it (`relative`). A line that holds a control keeps its place. For the eye: a
 * screen reader has the line itself, which is there throughout. Not one of the package's exports.
 */
export function UnderFigure({ moved, goodWhen = false, className, children }: UnderFigureProps) {
  return (
    <>
      {children && (
        <span className={cn('peer transition-opacity duration-150 ease-fast has-[a,button,input,[tabindex]]:opacity-100', moved && 'opacity-0', className)}>{children}</span>
      )}
      <AnimatePresence>
        {moved && (
          <motion.span
            aria-hidden
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: motionTransitions.easeExit }}
            transition={{ ...motionTransitions.easeSoft, delay: HALF_GONE }}
            className={cn(
              'pointer-events-none absolute inset-x-0 truncate text-xs text-muted-foreground peer-has-[a,button,input,[tabindex]]:hidden',
              children ? 'top-0' : 'top-1',
            )}
          >
            <Sentence moved={moved} goodWhen={goodWhen} />
          </motion.span>
        )}
      </AnimatePresence>
    </>
  )
}

/** Its figure set apart in it, wherever the language puts it. */
function Sentence({ moved: { words, difference, way }, goodWhen }: { moved: Moved; goodWhen: GoodWhen | false }) {
  const at = words.indexOf(difference)
  if (at < 0) return words
  const tone = goodWhen && { positive: TONE_TEXT.positive, negative: TONE_TEXT.negative, neutral: undefined }[changeTone(way, goodWhen)]
  return (
    <>
      {words.slice(0, at)}
      <span className={cn('font-medium tabular-nums', tone || 'text-foreground')}>{difference}</span>
      {words.slice(at + difference.length)}
    </>
  )
}
