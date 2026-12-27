import type { ReactNode } from 'react';
interface MovingFigureProps {
    /** The figure, as written: a text or a number moves, anything else is drawn as it is. */
    children: ReactNode;
}
/**
 * A figure as text, whose digits that changed move where what holds it says so (`MovesContext`): from below as it rises,
 * from above as it falls; those that changed while the tab was hidden, as it is come back to. Plain text before and after, in
 * the digits it has around it. Not one of the package's exports.
 */
export declare function MovingFigure({ children }: MovingFigureProps): string | number | bigint | boolean | Iterable<ReactNode> | Promise<string | number | bigint | boolean | import("react").ReactPortal | import("react").ReactElement<unknown, string | import("react").JSXElementConstructor<any>> | Iterable<ReactNode> | null | undefined> | import("react").JSX.Element | null | undefined;
export {};
