import { Component } from 'react';
import type { RefObject } from 'react';
export interface GlidesProps {
    /** The frame, which cuts what it holds meanwhile (`GLIDES`); none, and nothing moves. */
    box: RefObject<HTMLElement | null> | null;
    /** What it holds, by a name of its own: another name, and it glides. */
    of: string;
}
/** Draws nothing. A class, as its frame's height is read at the last moment before what it holds is another thing. */
export declare class Glides extends Component<GlidesProps, object, number | null> {
    getSnapshotBeforeUpdate(before: GlidesProps): number | null;
    componentDidUpdate(_before: GlidesProps, _state: object, height: number | null): void;
    render(): null;
}
