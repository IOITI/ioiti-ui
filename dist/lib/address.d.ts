import type { DataTableState } from '../components/ui/advanced-data-table.js';
import type { DateRange } from '../components/ui/calendar.js';
import type { ChartSpan } from './chart-group.js';
/**
 * How one value is kept under one name of the address: read from what the name holds (none, one, or several values),
 * and written back as what it should hold. What equals its default is not written: an address stays short, and a
 * page opened without it shows what it shows by default.
 */
export interface AddressCodec<T> {
    /** The value the name's values say; its default where they say nothing it knows. */
    read: (values: readonly string[]) => T;
    /** The values the name should hold for it: none for its default. */
    write: (value: T) => readonly string[];
}
/** What a range of days is kept as: some of the last days (`30`), all time (`all`), or its own days (`2026-10-01..2026-10-31`). */
export interface RangeCodecOptions {
    /** The range where the address says none: so many of the last days, or all time. 30 days by default. */
    default?: number | 'all';
    /** The numbers of last days kept as such (`period=30`, read again against today): DateRangeFilter's, 7, 30 and 90. */
    presets?: readonly number[];
    /** Today, for the last days: the clock's by default. */
    today?: () => Date;
}
/** How a value of each kind is kept in the address. Make each once, outside the component that reads it. */
export declare const param: {
    /** Words as they are written (a search); `fallback` (nothing by default) is not written. */
    text(fallback?: string): AddressCodec<string>;
    /** One of some values (a tab, a status): `fallback` for anything else, and not written. */
    oneOf<const V extends string>(values: readonly V[], fallback: V): AddressCodec<V>;
    /** A number (a page, a number of hours), whole unless said otherwise, between `min` and `max`: `fallback` outside them. */
    number(fallback: number, { min, max, whole }?: {
        min?: number;
        max?: number;
        whole?: boolean;
    }): AddressCodec<number>;
    /** Something on or off (`?archived=1`): off by default, and not written. */
    flag(): AddressCodec<boolean>;
    /** Several values under one name (`?state=open&state=late`), in their order; held to `values` where they are given. */
    list<const V extends string = string>(values?: readonly V[]): AddressCodec<V[]>;
    /** A day (`2026-10-31`), at its midnight where the page is; `fallback` (none by default) is not written. */
    day(fallback?: Date | null): AddressCodec<Date | null>;
    /**
     * A range of days, as DateRangeFilter gives it: so many of the last days kept as such (`30`, read again against
     * today, so that a link says "the last 30 days" tomorrow too), all time (`all`), or days of its own
     * (`2026-10-01..2026-10-31`, either end open).
     */
    range({ default: fallback, presets, today }?: RangeCodecOptions): AddressCodec<DateRange>;
    /** The stretch of time a chart shows (`2026-10-03..2026-10-05`, moments in UTC); the whole, `null`, is not written. */
    span(): AddressCodec<ChartSpan | null>;
};
/** How a data table's state is kept in the address: its search, its filters, its sort, its page and its size. */
export interface TableAddressOptions {
    /** The ids of the columns that filter: each is a name of its own, given once for each value chosen. */
    filters?: readonly string[];
    /** The rows of a page where the address says nothing. */
    pageSize: number;
    /** What the search starts with where the address has no `q` (a link that looks for one row). */
    search?: string;
}
/**
 * A data table's state as the address says it: `?q=24150&action=long&sort=amount&order=asc&page=3&size=50`. What it
 * does not say is as at first.
 */
export declare function readTableState(params: URLSearchParams, { filters, pageSize, search }: TableAddressOptions): DataTableState;
/** The address's names with a data table's state written among them; the page's other names are kept as they are. */
export declare function writeTableState(params: URLSearchParams, state: DataTableState, { filters, pageSize, search }: TableAddressOptions): URLSearchParams;
