import React from 'react';
import type { RowMoment } from '../../lib/row-moment.js';
import type { SelectionActionItem } from './selection-basket.js';
import type { RemovalState } from '../useRemoval.js';
export type SortDirection = 'asc' | 'desc' | null;
export type DataTableViewMode = 'auto' | 'table' | 'cards';
/**
 * ioiti-ui: who pages, sorts and filters. `client`: the table, over the rows it is given. `server`: the server, which
 * gives one page at a time; the table shows it as it is and asks for another through `onStateChange`.
 */
export type DataTablePaging = 'client' | 'server';
export interface ColumnDef<T> {
    id: string;
    header: string;
    accessorKey?: keyof T;
    accessorFn?: (row: T) => any;
    cell?: (info: {
        row: T;
        value: any;
    }) => React.ReactNode;
    sortable?: boolean;
    filterable?: boolean;
    filterOptions?: Array<{
        label: string;
        value: string;
    }>;
    /**
     * ioiti-ui: how its filter is drawn in the filter group. `list`: a button that opens its options to
     * tick, each with the rows it would leave, a search of its own past seven of them. `toggle`: each
     * option a button of its own, pressed one at a time. `auto` (the default): a toggle for one or two
     * options (an on/off pair: give them labels that say themselves, "Paid" and "Unpaid"), a list for more.
     */
    filterDisplay?: 'auto' | 'list' | 'toggle';
    width?: string;
    align?: 'left' | 'center' | 'right';
    priority?: 'high' | 'medium' | 'low';
    /** ioiti-ui: not shown until it is picked in the column list. */
    defaultHidden?: boolean;
}
export interface DataTableContextValue<T = any> {
    data: T[];
    columns: ColumnDef<T>[];
    getRowId: (row: T, index: number) => string;
    viewMode: DataTableViewMode;
    setViewMode: (mode: DataTableViewMode) => void;
    sortColumn: string | null;
    sortDirection: SortDirection;
    handleSort: (columnId: string) => void;
    searchTerm: string;
    setSearchTerm: (term: string) => void;
    activeFilters: Record<string, string[]>;
    toggleFilter: (columnId: string, value: string) => void;
    clearFilters: () => void;
    /** ioiti-ui: a column's filter set at once (an option pressed, the other one of its pair let go; a list cleared). */
    setFilter: (columnId: string, values: string[]) => void;
    /** ioiti-ui: how many rows each option of a column's filter would leave, the search and the other filters as they are. */
    countOptions: (columnId: string) => Record<string, number>;
    selectable: boolean;
    selectedRowIds: ReadonlySet<string>;
    /** ioiti-ui: whether a row can be selected (a box of its own, counted by "select all"). */
    isRowSelectable: (row: T) => boolean;
    /** ioiti-ui: the bulk actions are in the selection basket under the table. */
    selectionBasket?: DataTableSelectionBasket;
    toggleRowSelection: (id: string) => void;
    toggleSelectAll: () => void;
    isAllSelected: boolean;
    /** ioiti-ui: whether a row of the page can be selected at all (the header's box is disabled otherwise). */
    canSelectPage: boolean;
    isIndeterminate: boolean;
    expandedRowIds: Set<string>;
    toggleRowExpansion: (id: string) => void;
    renderSubComponent?: (row: T) => React.ReactNode;
    /** ioiti-ui: a click anywhere on a row opens it, and what names a row for its expand button. */
    expandOnRowClick: boolean;
    rowLabel?: (row: T) => string;
    /** ioiti-ui: when a row is of, read with the charts of the ChartGroup around the table. */
    rowMoment?: (row: T) => RowMoment | null | undefined;
    hiddenColumnIds: Set<string>;
    toggleColumnVisibility: (columnId: string) => void;
    currentPage: number;
    setCurrentPage: (page: number) => void;
    pageSize: number;
    setPageSize: (size: number) => void;
    totalPages: number;
    totalFilteredCount: number;
    paginatedData: T[];
    /** ioiti-ui: who pages, sorts and filters: the table over the rows it is given, or the server. */
    paging: DataTablePaging;
    /**
     * ioiti-ui: `data` holds only some of the rows there are (the table pages over them itself): how many it holds, how
     * many there are, and the way to more. Nothing where it holds them all, or where the server pages.
     */
    partial?: {
        loaded: number;
        total: number;
        note?: React.ReactNode;
        onLoadMore?: () => void;
        loadingMore: boolean;
    };
    /** ioiti-ui: whether a column's filter can say the rows each of its options would leave. */
    countsOptions: boolean;
    /** ioiti-ui: the records are on their way (the table's `loading`), where EasyUI's said `isLoading`. */
    loading?: boolean;
    /** ioiti-ui: other rows are on their way while those there stay (the table's `refreshing`). */
    refreshing?: boolean;
    error?: string | null;
    accentColor?: string;
}
export declare function useDataTable<T = any>(): DataTableContextValue<T>;
export interface DataTableToolbarProps {
    title?: string;
    /** ioiti-ui: the search's placeholder; the provider's language's by default ("Search…"). */
    searchPlaceholder?: string;
    onBulkDelete?: (selectedIds: string[]) => void;
    onBulkExport?: (selectedIds: string[]) => void;
    className?: string;
}
export declare const DataTableToolbar: React.FC<DataTableToolbarProps>;
export interface DataTableFiltersProps {
    className?: string;
}
/**
 * ioiti-ui: the filters as Elastic UI's filter group (EuiFilterGroup, EuiFilterButton), written from its
 * documentation (none of its code): one bar of buttons joined together, a column that filters a button, or an
 * on/off pair; then a way to clear them. EasyUI showed every option of every column at once.
 */
export declare const DataTableFilters: React.FC<DataTableFiltersProps>;
export interface DataTableContentProps {
    className?: string;
    /** ioiti-ui: what a table without a row says; the provider's language's by default ("Nothing to show"). */
    emptyTitle?: string;
    emptyDescription?: string;
}
export declare const DataTableContent: React.FC<DataTableContentProps>;
export interface DataTablePaginationProps {
    pageSizeOptions?: number[];
    className?: string;
}
export declare const DataTablePagination: React.FC<DataTablePaginationProps>;
/** ioiti-ui: what the selection basket of a table offers, and what it calls a row. */
export interface DataTableSelectionBasket {
    noun: [string, string];
    actions: SelectionActionItem[];
    /** What draws an action that leads to another page; the application's link (LinkProvider) by default. */
    linkComponent?: React.ElementType;
}
/** ioiti-ui: what the reader chose in a table: its search, its filters, its sort and its page. */
export interface DataTableState {
    search: string;
    filters: Record<string, string[]>;
    sort: {
        column: string;
        direction: 'asc' | 'desc';
    } | null;
    page: number;
    /** How many rows a page holds, once the reader chose it or the page holds it; `defaultPageSize` without it. */
    pageSize?: number;
}
export interface DataTableProps<T = any> {
    data: T[];
    columns: ColumnDef<T>[];
    getRowId?: (row: T, index: number) => string;
    defaultPageSize?: number;
    defaultViewMode?: DataTableViewMode;
    accentColor?: string;
    /** Row checkboxes for bulk actions (default true). */
    selectable?: boolean;
    /** ioiti-ui: a selection the page holds, told of each change; without it the table keeps its own. */
    selectedRowIds?: ReadonlySet<string>;
    onSelectionChange?: (ids: Set<string>) => void;
    /** ioiti-ui: the rows that can be selected; the others have no box, and "select all" leaves them out. */
    isRowSelectable?: (row: T) => boolean;
    /** ioiti-ui: the bulk actions, in EasyUI's selection basket under the table once a row is selected. */
    selectionBasket?: DataTableSelectionBasket;
    renderSubComponent?: (row: T) => React.ReactNode;
    /** ioiti-ui: what the search holds when the table appears (a link to one row). */
    initialSearch?: string;
    /** ioiti-ui: the rows shown opened when the table appears. */
    initialExpandedRowIds?: string[];
    /** ioiti-ui: the filters chosen when the table appears (a link to some of the rows), by column id. */
    initialFilters?: Record<string, string[]>;
    /**
     * ioiti-ui: the search, the filters, the sort and the page as the page holds them (in its address, for a link
     * or a reload to show the same rows), told of each change by `onStateChange`; without it the table keeps its own.
     */
    state?: DataTableState;
    /** ioiti-ui: told of each change of the search, the filters, the sort or the page. */
    onStateChange?: (state: DataTableState) => void;
    /** ioiti-ui: a click anywhere on a row opens it, not only its arrow. */
    expandOnRowClick?: boolean;
    /** ioiti-ui: one row open at a time: opening another closes it. */
    singleExpand?: boolean;
    /** ioiti-ui: what names a row, for its expand button ("Open …"). */
    rowLabel?: (row: T) => string;
    /**
     * ioiti-ui: when a row is of, for the charts of the `ChartGroup` around the table: pointing at the row, or the focus in
     * it, reads that moment in them, and a chart read there lights its rows. A moment, or `{ from, to }`, how long it lasted
     * (`to: null`, it still does).
     */
    rowMoment?: (row: T) => RowMoment | null | undefined;
    /** ioiti-ui: the records are on their way: rows to come in their place, said, and nothing counted yet. */
    loading?: boolean;
    /**
     * ioiti-ui: other rows are on their way while those there stay, dimmed and said busy (another page asked of the
     * server, a refresh): `loading` is for no rows yet.
     */
    refreshing?: boolean;
    /**
     * ioiti-ui: its rows come and go by themselves, as the page polls its server: one that comes is marked for a moment, the
     * others glide to their new place, one that leaves fades first. What the reader chooses (the search, a filter, the sort,
     * a page) is made at once, the server's answer to it too; so are the rows of another question (other days), known by the
     * `QueryState` around it. Its rows need an id of their own: theirs, or `getRowId`'s.
     */
    live?: boolean;
    /**
     * ioiti-ui: what `useRemoval` gives: a row removed fades and the others close up, one that Undo brings back is marked in
     * its place. Any other change of the rows is made at once, unless they are `live`.
     */
    removal?: RemovalState;
    error?: string | null;
    /**
     * ioiti-ui: who pages, sorts and filters. `client`, the default: the table, over `data`. `server`: `data` is one page
     * as the server gave it, shown as it is; the page fetches by `state` (its search, filters, sort, page and
     * `pageSize`), told of each change by `onStateChange`, and `total` says how many rows the search and the filters leave.
     */
    paging?: DataTablePaging;
    /**
     * ioiti-ui: how many rows there are. Where the table pages (`client`) and `data` holds only some of them (the
     * newest 2,000), it says so under its rows; where the server pages, it is what the pages and the count are made of.
     */
    total?: number;
    /** ioiti-ui: the page's own words after "2,000 of 5,431 are loaded": how to see the others (a shorter period). */
    totalNote?: React.ReactNode;
    /** ioiti-ui: asks for more of the rows `total` counts, where `data` holds only some: a button beside those words. */
    onLoadMore?: () => void;
    /** ioiti-ui: more rows are on their way, asked by `onLoadMore`: its button pending. */
    loadingMore?: boolean;
    /**
     * ioiti-ui: the rows each option of a column's filter would leave, by column id then option, as the server counts
     * them (`paging="server"`); without it a list shows its options without a count.
     */
    filterCounts?: Record<string, Record<string, number>>;
    className?: string;
    children?: React.ReactNode;
}
export declare function DataTable<T = any>({ data, columns, getRowId, defaultPageSize, defaultViewMode, accentColor, selectable, selectedRowIds: heldSelection, onSelectionChange, isRowSelectable, selectionBasket, renderSubComponent, initialSearch, initialExpandedRowIds, initialFilters, state: heldState, onStateChange, expandOnRowClick, singleExpand, rowLabel, rowMoment, loading, refreshing, live, removal, error, paging, total, totalNote, onLoadMore, loadingMore, filterCounts, className, children, }: DataTableProps<T>): React.JSX.Element;
export interface AdvancedDataTableProps<T = any> extends DataTableProps<T> {
    title?: string;
    searchPlaceholder?: string;
    /** ioiti-ui: what to say when there is no row at all (as opposed to none matching a search). */
    emptyTitle?: string;
    emptyDescription?: string;
    onBulkDelete?: (selectedIds: string[]) => void;
    onBulkExport?: (selectedIds: string[]) => void;
}
export declare function AdvancedDataTable<T = any>({ data, columns, title, searchPlaceholder, emptyTitle, emptyDescription, onBulkDelete, onBulkExport, ...props }: AdvancedDataTableProps<T>): React.JSX.Element;
