import type { RefCallback } from 'react';
/** Within this of its foot, in pixels, a view that comes down is at it, and none needs a way back there: a line or two. */
export declare const AT_FOOT = 48;
type Frame = Pick<HTMLElement, 'scrollTop' | 'scrollHeight' | 'clientHeight'>;
/** Whether *frame* shows the end of what it holds, or nearly. */
export declare const isAtFoot: (frame: Frame) => boolean;
/** What *element* scrolls in: the nearest frame around it made to scroll, or the window's own. */
export declare function scrollerOf(element: Element): HTMLElement;
/**
 * Glides *frame* to its foot, wherever that is by then, and gives what stops it; *ended* is told whether it came there. At
 * once where motion is reduced. The reader's own scroll up on the way is theirs: it stops where they are.
 */
export declare function glideToFoot(frame: HTMLElement, ended?: (there: boolean) => void): () => void;
/** What `useFollowEnd` follows. */
export interface FollowEndOptions {
    /** What is written, by a name of its own (a conversation's id, its latest request's): another one is followed from its foot. */
    of?: string | number;
    /**
     * It is being written: what grows is followed. Once it is not, the view stays where it is; written on, it is followed
     * again by a reader who is at its foot.
     */
    live?: boolean;
}
/** What `useFollowEnd` gives. */
export interface FollowEndState {
    /** For the element what is written is in: its growth is followed, in whatever scrolls around it. */
    ref: RefCallback<HTMLElement>;
    /** The reader has scrolled up from what is being written: the moment for a way back. */
    away: boolean;
    /** Glides to the foot, followed again from there. */
    toEnd: () => void;
}
/**
 * Follows what is written as it is read: the view stays at the foot of what scrolls as it grows, lets go as the reader
 * scrolls up, and is taken up again once they are back there, or by `toEnd`. `FollowEnd` draws the button too.
 */
export declare function useFollowEnd({ of, live }?: FollowEndOptions): FollowEndState;
export {};
