import type { ReactNode } from 'react';
export interface SweptProps {
    /** The edge it came from: it goes sideways, or back there. */
    edge: 'top' | 'bottom';
    /** Pushed away: it is closed, as by its button. */
    onSwept: () => void;
    /** Held, or let go of: its time stops meanwhile. */
    onHeld: (held: boolean) => void;
    children: ReactNode;
}
/**
 * What can be pushed away by hand: a toast. It follows the finger or the pointer, and goes on its way once pushed far
 * enough, or fast enough; else it comes back. With a mouse, a drag that starts on its words (`data-words`) selects them.
 */
export declare function Swept({ edge, onSwept, onHeld, children }: SweptProps): import("react").JSX.Element;
