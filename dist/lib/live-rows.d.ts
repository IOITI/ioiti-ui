import type { ReactElement, ReactNode } from 'react';
/** What a live list says to one of its rows: whether it is news as it is drawn, whether it is on its way out. */
export interface LivePlace {
    news: boolean;
    leaving: boolean;
    /** Brought back by Undo: marked as a part one is led to. */
    back?: boolean;
}
/** What a live list is made from. */
export interface LiveGiven {
    children: ReactNode;
    /** What the reader chose (a search, a sort, a page): a change that comes with another is theirs, made at once. */
    view?: string;
    /** The server cuts it into pages: the rows of a choice come later than it, and are made at once too. */
    server?: boolean;
    /** More rows the reader asked for are on their way. */
    asking?: boolean;
    /** Other rows are on their way, whoever asked for them. */
    busy?: boolean;
    /** The keys of every row of the list, where those drawn are a page of them: one of another page is no news. */
    among?: ReadonlySet<string>;
    /** They are of an earlier answer, kept while the one asked for comes: those that take their place are no news. */
    earlier?: boolean;
    /** When the answer they are of came, where it is known: an older one is another question's, kept from before. */
    at?: number | null;
    /** The reader's own removals (`useRemoval`): the keys left out, and the one Undo brought back. */
    removal?: {
        hidden: ReadonlySet<string>;
        back: string | null;
    };
    /** Its rows do not come and go by themselves: a removal and its undoing alone are seen to. */
    quiet?: boolean;
}
/** A row drawn: one of the list's, or one that has left it and fades where it was. */
export interface DrawnRow {
    key: string;
    child: ReactElement;
    place: LivePlace;
}
export interface LiveState extends LiveGiven {
    rows: DrawnRow[];
    /** Whether rows came, went or changed places for those that stayed to glide: not in a change made at once. */
    moved: boolean;
    /** The reader's choice is not answered yet: the rows it brings are no news. */
    awaited: boolean;
}
/** A list as it is first drawn: no row of it is news. */
export declare function firstRows(given: LiveGiven): LiveState;
/**
 * Whether what is drawn is of an answer to another question (the days, an account chosen beside it) than what was: the one
 * that an earlier answer stood in for, or one kept from before and shown again.
 */
export declare function answersAnother(given: Pick<LiveGiven, 'earlier' | 'at'>, before: Pick<LiveGiven, 'earlier' | 'at'>): boolean;
/** The list once it is given again. */
export declare function nextRows(given: LiveGiven, before: LiveState): LiveState;
/** The list once the rows of *gone* have faded: those that stay close up, and what fills their room is drawn. */
export declare function closedUp(state: LiveState, gone: ReadonlySet<string>): Pick<LiveState, 'rows' | 'moved'>;
/** How long a row that leaves takes to fade, in milliseconds (motion.css, data-leaving; a test holds the two together). */
export declare const LEAVING_MS: number;
/** How far under the top of *list* each of its rows stands. What draws a row elsewhere meanwhile, a glide, is not counted. */
export declare function placesIn(list: HTMLElement): Map<Element, number>;
/**
 * Draws each row of *list* where it was, and lets it glide to where it is now. A glide is added to those under way: a row
 * that is moved again as it glides goes on from where it is seen. One that was not drawn and is no news (it fills the end)
 * comes with the row above it, as it fades in. Those out of the window before and after are left alone.
 */
export declare function glideFrom(list: HTMLElement, before: Map<Element, number>): void;
