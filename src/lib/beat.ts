import { useState } from 'react'

/**
 * A ring that leaves a dot once for each answer (`animate-beat`): drawn while `beating`, as *beat* changes (the moment of
 * the last one, a count), and gone at its `onAnimationEnd`. An answer that comes meanwhile starts none: it is one beat.
 * None is drawn for what was there from the start, nor while *still* (nothing answers, the page is paused).
 */
export function useBeat(beat: number | string | null, still = false): { beating: boolean; onAnimationEnd: () => void } {
  const [last, setLast] = useState(beat)
  const [beating, setBeating] = useState(false)
  if (beat !== last) {
    setLast(beat)
    if (beat !== null && !still) setBeating(true)
  } else if (still && beating) setBeating(false)
  return { beating: beating && !still, onAnimationEnd: () => setBeating(false) }
}
