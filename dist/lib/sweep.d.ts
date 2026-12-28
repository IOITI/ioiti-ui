export interface Push {
    offset: {
        x: number;
        y: number;
    };
    velocity: {
        x: number;
        y: number;
    };
}
/** Which way a toast let go of goes on: a side, or the edge it came from; `null` where it comes back. */
export declare function sweptTo({ offset, velocity }: Push, edge: 'top' | 'bottom'): 'left' | 'right' | 'top' | 'bottom' | null;
