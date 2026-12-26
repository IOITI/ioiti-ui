import { jsx as _jsx } from "react/jsx-runtime";
import { FreshnessContext, MovesContext } from './freshness-context.js';
import { MovingFigure } from './MovingFigure.js';
import { Reshape } from './Reshape.js';
/**
 * A count, in the pill or the line it is in (a badge, "3 selected"): its digits that change roll, and the box it is in glides
 * to its width (which cuts what it holds meanwhile: `RESHAPES`). Not one of the package's exports, nor for a table's cells:
 * a page of rolling figures cannot be read.
 */
export function Count({ children }) {
    return (_jsx(Reshape, { of: String(children), children: _jsx(FreshnessContext, { value: null, children: _jsx(MovesContext, { value: true, children: _jsx(MovingFigure, { children: children }) }) }) }));
}
