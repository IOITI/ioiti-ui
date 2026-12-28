/** The element the window scrolls. */
export declare const windowScroller: () => HTMLElement;
/** Where *frame* shows what it scrolls, from the top of the window: all of the window, where the window scrolls it. */
export declare function viewOf(frame: HTMLElement): {
    top: number;
    bottom: number;
};
