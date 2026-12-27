/** The longest list whose items move: past it, as when most of a list is new, the change is drawn at once. */
export declare const ROOM_FOR = 40;
/** Where an item stands in its list, and how large it is. */
interface Spot {
    x: number;
    y: number;
    width: number;
    height: number;
}
/** How a list stands before it changes: its items, its height, on its way or at rest, the views around it, and what has the focus in it. */
export interface Before {
    focus: {
        item: HTMLElement;
        items: HTMLElement[];
        control: number;
    } | null;
    spots: Map<HTMLElement, Spot>;
    height: number;
    views?: (less: number) => void;
}
/** The item of *list* that has the focus, and which of its controls does, counted from its end. */
export declare function focusIn(list: HTMLElement): Before['focus'];
/** Read as a list is about to change, for `makeRoom` once it has. */
export declare const standing: (list: HTMLElement) => Before;
/** The item that had the focus gone, gives it to the same control of the item now in its place, or of the last one. */
export declare function keepFocus(focus: Before['focus']): void;
/** Moves the items of *list*, just changed, from where they stood *before* (`standing`), and the list to its new height. */
export declare function makeRoom(list: HTMLElement, { spots: before, height, views, focus }: Before): void;
/** Keys for items told by a name that two of them may have: the second "Paris" is another than the first. */
export declare function keysOf(names: readonly unknown[]): string[];
export {};
