/** The colour behind an element: its own background, else the nearest of its parents'; none where all are clear. */
export declare function groundOf(element: Element | null): string | null;
/** `canvas` drawn on `colour`; itself where there is no colour, or no canvas to draw on (a test's). */
export declare function onGround(canvas: HTMLCanvasElement, colour: string | null): HTMLCanvasElement;
