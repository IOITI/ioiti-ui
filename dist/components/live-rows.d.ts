import type { ReactElement, ReactNode, Ref, RefObject } from 'react';
import type { LiveGiven } from '../lib/live-rows.js';
interface LiveRowsProps {
    /** The element whose children the rows are: a `<tbody>`, a `<ul>`, the stack of a table's cards. */
    list: RefObject<HTMLElement | null>;
    /** Whether they come and go by themselves, with what the reader chose of them where the list knows it; as any rows without. */
    live: boolean | Omit<LiveGiven, 'children' | 'earlier' | 'at'> | undefined;
    /** The reader's own removals (`useRemoval`), in a list live or not. */
    removal?: LiveGiven['removal'];
    children: ReactNode;
}
/** The rows of a list, in the element that holds them. Where motion is reduced, none glides: the fades stay. */
export declare function LiveRows({ list, live, removal, children }: LiveRowsProps): string | number | bigint | boolean | Iterable<ReactNode> | Promise<string | number | bigint | boolean | import("react").ReactPortal | ReactElement<unknown, string | import("react").JSXElementConstructor<any>> | Iterable<ReactNode> | null | undefined> | import("react").JSX.Element | null | undefined;
interface RankedProps {
    /** The element whose children the rows are. */
    list: RefObject<HTMLElement | null>;
    /** Its rows' keys, in their order. */
    order: readonly string[];
    children: ReactNode;
}
/**
 * The rows of a ranking, in the element that holds them: as their order changes, each glides to its new place, and one that
 * comes fades in. None is news: what changed is the whole.
 */
export declare function RankedRows(props: RankedProps): import("react").JSX.Element;
interface RowProps {
    ref?: Ref<HTMLElement>;
    children?: ReactNode;
    inert?: boolean;
    'data-leaving'?: '';
}
interface LiveRowProps {
    /** Marked as it comes by itself: not what a row holds under it, a row of its own. */
    marks?: boolean;
    children: ReactElement<RowProps>;
}
/**
 * A row, around its element: in a live list, marked where it came by itself, and out of reach while it fades. In any
 * other, the element alone.
 */
export declare function LiveRow({ marks, children }: LiveRowProps): import("react").JSX.Element;
export {};
