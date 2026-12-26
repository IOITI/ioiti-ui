import { Component } from 'react';
import type { ReactNode } from 'react';
export interface ReshapeProps {
    /**
     * What is shown, by a name of its own: another name, and the box glides to its new width. Without one (what is shown is
     * the application's own), its width is read each time it is drawn again.
     */
    of?: string;
    children: ReactNode;
}
/**
 * Reads how wide the box it is in was just before it changes, as no hook can. Not in a table, which the browser lays out
 * whole at each step of a column's width. The box cuts what it holds meanwhile (`RESHAPES`).
 */
export declare class Reshape extends Component<ReshapeProps, object, number | null> {
    private readonly mark;
    private box;
    getSnapshotBeforeUpdate(before: ReshapeProps): number | null;
    componentDidUpdate(_before: ReshapeProps, _state: object, width: number | null): void;
    render(): import("react").JSX.Element;
}
