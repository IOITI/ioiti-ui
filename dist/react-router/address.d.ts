import type { DataTableState } from '../components/ui/advanced-data-table.js';
import type { DateRange } from '../components/ui/calendar.js';
import type { AddressCodec, RangeCodecOptions, TableAddressOptions } from '../lib/address.js';
/** What a change of the address is: its names and what each should hold (none: taken away), or a change of its own. */
export type AddressChange = Readonly<Record<string, string | readonly string[] | null | undefined>> | ((params: URLSearchParams) => void);
/** How a change is written into the browser's history: in place of the address (`replace`, the default), or after it. */
export interface AddressWriteOptions {
    /** `push` for a move the browser's Back should undo (another record shown); `replace` for a filter, a page, a tab. */
    history?: 'replace' | 'push';
}
/** The address's query, and the one way to change it. */
export type AddressUpdate = (change: AddressChange, options?: AddressWriteOptions) => void;
/**
 * The address's query (`?status=closed&page=2`), and the way to change some of its names: the others are kept, and so
 * is the part of the page it shows (`#trades`). Two changes made in the same moment both land, from two hooks too
 * under RouterRoot. A change takes the address's place in the history by default (`history: 'push'` keeps it).
 */
export declare function useAddress(): [URLSearchParams, AddressUpdate];
/**
 * One value of the page kept under one name of the address, read by its codec (`param.oneOf`, `param.number`,
 * `param.range`…): the value, the way to set it, and the link to the page with another (for a tab drawn as a link).
 * Its default is not written. Give a codec made once, outside the component.
 */
export declare function useAddressParam<T>(name: string, codec: AddressCodec<T>): [T, (value: T, options?: AddressWriteOptions) => void, (value: T) => string];
/**
 * A range of days kept in the address, as DateRangeFilter gives and takes it: so many of the last days kept as such
 * (`period=30`, the same days again tomorrow), all time (`period=all`), or days of its own (`period=2026-10-01..2026-10-31`).
 */
export declare function useAddressRange(name?: string, options?: RangeCodecOptions): [DateRange, (range: DateRange, options?: AddressWriteOptions) => void];
/** What a data table kept in the address gives: the props it takes, and what the page asks its server for. */
export interface AddressTable {
    /** The table's state as the address says it: give it to the table's `state`. */
    state: DataTableState;
    /** Writes each change into the address: give it to the table's `onStateChange`. */
    onStateChange: (state: DataTableState) => void;
    /**
     * What the page fetches by: the state, its search held back while it is being typed (`pause`), so that a server is
     * asked once the typing pauses, not at each key.
     */
    asked: DataTableState;
}
/** How a data table is kept in the address, and how long a search being typed is held back. */
export interface AddressTableOptions extends TableAddressOptions {
    /** How long the typing pauses before the search is asked for, in milliseconds: 250 by default. */
    pause?: number;
}
/**
 * A data table's search, filters, sort, page and size kept in the address (`?q=…&status=late&sort=amount&order=asc&page=3`):
 * a reload, the browser's Back or a link sent shows the same rows, with no table drawn again to follow it. Another search,
 * filter or sort goes back to the first page. `asked` is what the page fetches by.
 */
export declare function useAddressTable({ pause, ...options }: AddressTableOptions): AddressTable;
