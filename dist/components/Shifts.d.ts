import { Component } from 'react';
import type { RefObject } from 'react';
export interface ShiftsProps {
    /** What the rows are in. */
    box: RefObject<HTMLElement | null>;
    /** The blocks, by a selector. */
    blocks: string;
    /** The rows in them, by a selector: a block goes as its first one does. */
    rows: string;
    /** How they are laid out, by a name of its own: another name, and they go to their new places. */
    of: string;
}
/** Draws nothing. A class, as the rows' places are read at the last moment before they change. */
export declare class Shifts extends Component<ShiftsProps, object, Map<Element, number> | null> {
    private places;
    getSnapshotBeforeUpdate(before: ShiftsProps): Map<Element, number> | null;
    componentDidUpdate(_before: ShiftsProps, _state: object, stood: Map<Element, number> | null): void;
    render(): null;
}
