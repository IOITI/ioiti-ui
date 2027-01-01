import type { RefObject } from 'react';
export interface Room {
    /** How many times its own height each is drawn at. */
    share: number;
    /** One more that has a height of its own, in pixels (0 where it is told otherwise). Returns what takes it out. */
    add: (height: number) => () => void;
}
/** The room of the panel around, `null` where none can be made larger. */
export declare const RoomContext: import("react").Context<Room | null>;
/** The height, given in the props of a chart, a log or a table, that it is drawn at: taller in a panel that is large. */
export declare function useRoomyHeight<Height extends number | string | undefined>(height: Height): Height;
/** What was tried: how many times taller, and how tall all that is held was then, in pixels. */
export interface Tried {
    share: number;
    held: number;
}
/**
 * How many times taller to try next, for what is held to fill its room; the last one tried again, and it is done. Never
 * less than their own heights, which scroll then, but where one of them alone is taller than its room.
 */
export declare function shareFor(room: number, heights: readonly number[], tried: readonly Tried[]): number;
/** The room of what *box* holds, shared while it is *large*. */
export declare function useRoom(box: RefObject<HTMLElement | null>, large: boolean): Room;
