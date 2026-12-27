import type { ReactNode } from 'react';
import type { GoodWhen } from '../lib/change.js';
import type { Moved } from './since-seen.js';
interface UnderFigureProps {
    /** By how much the figure changed while one was away; null at rest. */
    moved: Moved | null;
    /** Which way is good news, where the figure's changes have a tone: they are said without one otherwise. */
    goodWhen?: GoodWhen | false;
    /** The classes of the line, which lay out what it holds. */
    className?: string;
    /** The line there is at rest; none, and what is said stands where it would be. */
    children?: ReactNode;
}
/**
 * The line under a tile's figure, which says for a moment by how much the figure changed while one was away: over it, so that
 * nothing around moves. Its box is what holds it (`relative`). A line that holds a control keeps its place. For the eye: a
 * screen reader has the line itself, which is there throughout. Not one of the package's exports.
 */
export declare function UnderFigure({ moved, goodWhen, className, children }: UnderFigureProps): import("react").JSX.Element;
export {};
