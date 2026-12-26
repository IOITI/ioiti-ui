import type { ReactNode } from 'react'

import { FreshnessContext, MovesContext } from './freshness-context.js'
import { MovingFigure } from './MovingFigure.js'
import { Reshape } from './Reshape.js'

/**
 * A count, in the pill or the line it is in (a badge, "3 selected"): its digits that change roll, and the box it is in glides
 * to its width (which cuts what it holds meanwhile: `RESHAPES`). Not one of the package's exports, nor for a table's cells:
 * a page of rolling figures cannot be read.
 */
export function Count({ children }: { children: ReactNode }) {
  return (
    <Reshape of={String(children)}>
      <FreshnessContext value={null}>
        <MovesContext value>
          <MovingFigure>{children}</MovingFigure>
        </MovesContext>
      </FreshnessContext>
    </Reshape>
  )
}
