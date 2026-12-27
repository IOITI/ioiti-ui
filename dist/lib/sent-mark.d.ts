export interface SentMark {
    /** The classes it is drawn with: those of the ground or the frame of what is chosen. */
    className: string;
    /** The styles that take its own mark off what has it, while the one sent is on its way. */
    bare: Record<string, string>;
    /** Whether it goes behind the others, whose words stay over it: a ground. Over them otherwise, a bar or a ring. */
    behind?: boolean;
}
/**
 * Sends the mark of what is chosen to what has it, each time it is another's. *find* gives what has it, once drawn: null
 * where nothing has it, or more than one does, and nothing is sent then.
 */
export declare function useSentMark(find: () => HTMLElement | null, mark: SentMark): void;
/** What is chosen in *box*, by *selector*: null where it is none, or several. */
export declare function onlyOne(box: HTMLElement | null, selector: string): HTMLElement | null;
