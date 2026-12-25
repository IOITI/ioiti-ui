/** How long a mark lasts, in milliseconds: held for nearly half of it, then faded (motion.css; a test holds the two together). */
export declare const MARK_MS = 2400;
/** What a mark says: this row came, this part is where the link led. */
export type Mark = 'arrived' | 'landed';
/** Takes away the mark of *element*, if it has one. */
export declare function unmark(element: Element): void;
/** Marks *element* for a moment; from the start again if it was marked already. *How* is its attribute's value (motion.css). */
export declare function mark(element: Element, as: Mark, how?: string): void;
/**
 * Marks *element* at once, or as the page is looked at again where its tab is hidden: what came meanwhile is what one
 * comes back to see. Gives what stops the wait.
 */
export declare function markOnceSeen(element: Element, as: Mark, how?: string): () => void;
