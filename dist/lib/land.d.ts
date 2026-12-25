/**
 * Marks *element* as the part one is led to, once it is looked at. A tall one takes no mark: it fills what one sees, and an
 * outline around most of a page says nothing. Gives what stops waiting for a hidden tab.
 */
export declare function markLanded(element: Element): () => void;
/**
 * Brings *element* in sight and marks it for a moment: what an action made, the first field to correct, a day chosen
 * elsewhere. It goes to the middle of its frame, or to its top where it is tall, smoothly unless motion is reduced; the
 * options are `scrollIntoView`'s, over these. A tall one takes no mark, a table's row takes the one of a row that came.
 * AppShell does as much for the part an address names (`#part`). Nothing for an element that is not there.
 */
export declare function landOn(element: Element | null | undefined, options?: ScrollIntoViewOptions): void;
