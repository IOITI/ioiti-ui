import type { ReactNode } from 'react';
/** The props of `SortableList`. */
export interface SortableListProps<Item> {
    /** The items, in their order. */
    value?: readonly Item[];
    /** The items it starts with, the order left to it. */
    defaultValue?: readonly Item[];
    /** Told of the items in their new order, once one is let go of or moved by a key. */
    onChange?: (items: Item[]) => void;
    /** An item's key: its id, never its place. */
    getKey: (item: Item) => string;
    /** An item's name, its grip's for a screen reader ("Move Orders"), and what is said once it moved: its key by default. */
    getName?: (item: Item) => string;
    /** What is put in order ("Columns of the table"): the list's name for a screen reader. */
    label: string;
    /** What an item shows, beside its grip. */
    children: (item: Item, index: number) => ReactNode;
    /** Sends the items' keys with a form, in their order, each under this name. */
    name?: string;
    /** Nothing can be moved. */
    disabled?: boolean;
    /** Added to the list. */
    className?: string;
    /** Added to each item. */
    itemClassName?: string;
}
/**
 * A list put in order by hand: each item is dragged by its grip, the others making it room, or moved by the keys. The new
 * order is given once the item is let go of; Escape puts it back. A finger scrolls the page everywhere but on the grip.
 */
export declare function SortableList<Item>({ value, defaultValue, onChange, getKey, getName, label, children, name, disabled, className, itemClassName, }: SortableListProps<Item>): import("react").JSX.Element;
