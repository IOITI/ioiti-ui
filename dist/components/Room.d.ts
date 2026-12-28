import { Component } from 'react';
import type { HTMLAttributes, ReactNode, Ref, RefObject } from 'react';
import type { Before } from '../lib/room.js';
export interface RoomItemsProps {
    /** The element they are in. */
    list: RefObject<HTMLElement | null>;
    /** Drawn at once: something else moves them. */
    still?: boolean;
    /** The items, one element each, told by their key: never by their place. */
    children: ReactNode;
}
/**
 * The items of a list that is another component's element: the chips in a field. A class for getSnapshotBeforeUpdate alone,
 * as LiveRows': where the items stand is read at the last moment they do.
 */
export declare class RoomItems extends Component<RoomItemsProps, object, Before | null> {
    getSnapshotBeforeUpdate(before: RoomItemsProps): Before | null;
    componentDidUpdate(_before: RoomItemsProps, _state: object, stood: Before | null): void;
    render(): import("react").JSX.Element;
}
export interface RoomProps extends HTMLAttributes<HTMLElement> {
    /** The element the list is. */
    as?: 'div' | 'ul' | 'ol' | 'dl';
    /** Its element. */
    ref?: Ref<HTMLElement>;
    /** Drawn at once: something else moves its items. */
    still?: boolean;
    /** Its items, one element each, told by their key: never by their place. */
    children: ReactNode;
}
/**
 * A list that makes room: an item that comes fades in as the others give it its place, one that goes fades where it was as
 * they close up, and the list glides to its new height. The list is as it is now from the first moment.
 */
export declare function Room({ as: List, className, ref, still, children, ...rest }: RoomProps): import("react").JSX.Element;
