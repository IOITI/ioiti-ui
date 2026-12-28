/** What a list is told of the removals under way: its `removal`. */
export interface RemovalState {
    /** The keys of what is left out. */
    hidden: ReadonlySet<string>;
    /** The key of what came back last: its row is marked as it does. */
    back: string | null;
}
/** The options of `useRemoval`. */
export interface RemovalOptions<Item> {
    /**
     * Removes it for good, once its time to be undone is up: what your page did at once until now. Give back its promise
     * (`mutateAsync`), and the item comes back if it fails; what went wrong is yours to say.
     */
    onRemove: (item: Item) => unknown;
    /** What was removed, in its toast ("Alert removed"), or how to say it of an item. */
    title: string | ((item: Item) => string);
    /** What it says under its title: that it will be permanent in a few seconds, by default. */
    description?: string;
    /** The time to undo it, in milliseconds: 8 s by default. */
    duration?: number;
    /** An item's key, the one its row has: its `id` by default. */
    getKey?: (item: Item) => string;
}
/** What `useRemoval` gives. */
export interface Removal<Item> extends RemovalState {
    /** Takes an item off the page, and offers to undo it. */
    remove: (item: Item) => void;
    /** The items without those being removed: what the list draws. */
    kept: <Row extends Item>(items: readonly Row[]) => Row[];
}
/**
 * Removes with the time to undo: the item leaves the page at once, a toast offers to undo it, and `onRemove` is called when
 * its time is up, when the toast is closed, or as another item is removed. Undone, it comes back to its place. Draw
 * `kept(items)`, and give `removal={removal}` to the list (`DataTable`, `TableBody`, `LiveList`, `ItemList`): the row alone
 * fades and the others close up. The toast is ToastProvider's: it stays as the page changes. Nothing is removed if the
 * application is closed before.
 */
export declare function useRemoval<Item>(options: RemovalOptions<Item>): Removal<Item>;
