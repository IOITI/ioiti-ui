/** The words of an element, those hidden from a screen reader (`aria-hidden`: a required field's star) or kept out of sight left out. */
export declare function wordsOf(element: Element): string;
/** Several of them, as one line. */
export declare const lineOf: (elements: Element[]) => string;
/** What a control is called: by what names it, its label, or its own words. */
export declare function nameOf(control: Element): string;
