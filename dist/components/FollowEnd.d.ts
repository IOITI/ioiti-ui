import type { HTMLAttributes, ReactNode } from 'react';
import type { FollowEndOptions } from '../lib/follow-end.js';
/** The props of `FollowEnd`. */
export interface FollowEndProps extends HTMLAttributes<HTMLDivElement>, FollowEndOptions {
    /** What is written: a conversation, the steps of a job. It scrolls in the page, or in the frame around it. */
    children: ReactNode;
    /** The way back's words: "Latest" in the provider's language by default. */
    endLabel?: ReactNode;
}
/**
 * What is written as it is read, followed to its foot as it grows: an answer that streams, a job's steps. The reader who
 * scrolls up is left where they are, a "Latest" button at the foot of the view leading back. It goes around what grows,
 * within what scrolls (the page, a sheet, a frame of the page's own). For the lines of a log, a `LogViewer`.
 */
export declare function FollowEnd({ of, live, endLabel, className, children, ...box }: FollowEndProps): import("react").JSX.Element;
