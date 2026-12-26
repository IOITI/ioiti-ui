/** On a link that opens a page, then on that page's title: the browser moves one into the other (motion.css). */
export declare const OPENING_ATTRIBUTE = "data-opening";
/** On a link whose words are the name of its page: they stand in its title while its record loads. */
export declare const PAGE_NAME_ATTRIBUTE = "data-page-name";
/** A link followed in this tab. */
export interface FollowedLink {
    /** Its whole address, by which it is found again in its page as one comes back to it. */
    href: string;
    /** Its path alone. */
    pathname: string;
    /** What it says its page is to this one (`next`, `prev`). */
    rel: string;
    words: string;
    /** Whether it stood in the page itself: not in the sidebar, nor in the top bar. */
    inPage: boolean;
    /** Whether its words may travel to the title: it is then marked. */
    opening: boolean;
}
export interface FollowedLinks {
    /** Hears a click, before React and the router do. */
    follow: (event: MouseEvent) => void;
    /** The last link followed, given once: to the page it led to. */
    take: () => FollowedLink | null;
    /** The name of a page, as the last link to it said it, where its words were its name. */
    nameOf: (pathname: string) => string | undefined;
}
export declare const wordsOf: (element: Element) => string;
/** Whether a path of the browser's is *pathname*, a path of the router's: under the one the application is served at (`/admin`). */
export declare const leadsTo: (path: string, pathname: string) => boolean;
/** Marks what moves into the title, or the title itself. One at a time: two of one name, and the browser moves neither. */
export declare function markOpening(element?: Element): void;
export declare function followedLinks(): FollowedLinks;
