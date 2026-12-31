'use client';

import React, { useState, useEffect, useMemo, createContext, useContext, useId, useLayoutEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence, useReducedMotionConfig } from 'framer-motion';
import {
  ChevronDown,
  ChevronUp,
  ChevronsUpDown,
  Search,
  X,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Trash2,
  Download,
  AlertCircle,
  LayoutGrid,
  List,
} from 'lucide-react';
import { cn } from '../../lib/utils.js';
// ioiti-ui: what it says to its developer where a page asks the server for its pages and gives too little.
import { devWarn } from '../../lib/dev.js';
import { watchEdges } from '../../lib/fading-edges.js';
import { fieldBorder } from '../../lib/field-border.js';
// ioiti-ui: the filters' lists float as everything that floats.
import { useAnchoredLayer } from '../../lib/anchor.js';
import { momentText } from '../../lib/row-moment.js';
import type { RowMoment } from '../../lib/row-moment.js';
import { motionEntrances } from '../../lib/motion-recipes.js';
import { CHEVRON, CLOSE_SM, DISABLED, FADES_IN, FLOATING, GLIDES, MENU_ROW, PRESSABLE, SECTION } from '../../lib/recipes.js';
import { SelectionBasket } from './selection-basket.js';
import type { SelectionActionItem } from './selection-basket.js';
// ioiti-ui: every box of the table is the package's checkbox, EasyUI's draw-checkbox.
import { DrawCheckbox } from './draw-checkbox.js';
import { Skeleton } from './skeleton.js';
import { Hint } from '../Hint.js';
import type { LiveGiven } from '../../lib/live-rows.js';
import { LiveRow, LiveRows } from '../live-rows.js';
import type { RemovalState } from '../useRemoval.js';
import { Glides } from '../Glides.js';
// ioiti-ui: its words in the provider's language (`table`), its counts in its locale.
import { useFormat, useMessages } from '../locale-context.js';
import { Count } from '../Count.js';

// =============================================================================
// TYPES & INTERFACES
// =============================================================================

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
  cell?: (info: { row: T; value: any }) => React.ReactNode;
  sortable?: boolean;
  filterable?: boolean;
  filterOptions?: Array<{ label: string; value: string }>;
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
  // View Mode
  viewMode: DataTableViewMode;
  setViewMode: (mode: DataTableViewMode) => void;
  // Sorting
  sortColumn: string | null;
  sortDirection: SortDirection;
  handleSort: (columnId: string) => void;
  // Searching & Filtering
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  activeFilters: Record<string, string[]>;
  toggleFilter: (columnId: string, value: string) => void;
  clearFilters: () => void;
  /** ioiti-ui: a column's filter set at once (an option pressed, the other one of its pair let go; a list cleared). */
  setFilter: (columnId: string, values: string[]) => void;
  /** ioiti-ui: how many rows each option of a column's filter would leave, the search and the other filters as they are. */
  countOptions: (columnId: string) => Record<string, number>;
  // Selection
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
  // Expandable Rows
  expandedRowIds: Set<string>;
  toggleRowExpansion: (id: string) => void;
  renderSubComponent?: (row: T) => React.ReactNode;
  /** ioiti-ui: a click anywhere on a row opens it, and what names a row for its expand button. */
  expandOnRowClick: boolean;
  rowLabel?: (row: T) => string;
  /** ioiti-ui: when a row is of, read with the charts of the ChartGroup around the table. */
  rowMoment?: (row: T) => RowMoment | null | undefined;
  // Column Visibility
  hiddenColumnIds: Set<string>;
  toggleColumnVisibility: (columnId: string) => void;
  // Pagination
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
  partial?: { loaded: number; total: number; note?: React.ReactNode; onLoadMore?: () => void; loadingMore: boolean };
  /** ioiti-ui: whether a column's filter can say the rows each of its options would leave. */
  countsOptions: boolean;
  // Loading & State
  /** ioiti-ui: the records are on their way (the table's `loading`), where EasyUI's said `isLoading`. */
  loading?: boolean;
  /** ioiti-ui: other rows are on their way while those there stay (the table's `refreshing`). */
  refreshing?: boolean;
  error?: string | null;
  accentColor?: string;
}

const DataTableContext = createContext<DataTableContextValue | null>(null);

// ioiti-ui: of a live table, for the rows its content draws alone: what the reader chose, so that a change of the rows that
// comes with a choice, or answers it, is made at once; every row its pages are made of, so that one that comes from the
// next page is no news.
const LiveTableContext = createContext<Omit<LiveGiven, 'children'> | undefined>(undefined);


export function useDataTable<T = any>() {
  const ctx = useContext(DataTableContext);
  if (!ctx) {
    throw new Error('useDataTable must be used within <DataTable>');
  }
  return ctx as DataTableContextValue<T>;
}

// =============================================================================
// SUB-COMPONENTS (MINIMAL, SPATIOUS, GEIST FONT ONLY)
// =============================================================================

export interface DataTableToolbarProps {
  title?: string;
  /** ioiti-ui: the search's placeholder; the provider's language's by default ("Search…"). */
  searchPlaceholder?: string;
  onBulkDelete?: (selectedIds: string[]) => void;
  onBulkExport?: (selectedIds: string[]) => void;
  className?: string;
}

export const DataTableToolbar: React.FC<DataTableToolbarProps> = ({
  title,
  searchPlaceholder,
  onBulkDelete,
  onBulkExport,
  className,
}) => {
  // ioiti-ui: its words in the provider's language, its own props given over them.
  const words = useMessages().table;
  const {
    searchTerm,
    setSearchTerm,
    selectedRowIds,
    selectionBasket,
    columns,
    hiddenColumnIds,
    toggleColumnVisibility,
    viewMode,
    setViewMode,
  } = useDataTable();

  // ioiti-ui: the search, to give it the focus back once its × has emptied it (the × goes with what was typed).
  const searchRef = useRef<HTMLInputElement>(null);
  const [isColumnPickerOpen, setIsColumnPickerOpen] = useState(false);
  // ioiti-ui: the columns' list is an anchored layer (src/lib/anchor.ts): in document.body, out of the frame's
  // overflow that cut it, beside its button where the window has room; Escape, a Tab out of it or a press elsewhere
  // closes it (none did), the focus back on its button.
  const columnPickerId = useId();
  const columnTriggerRef = useRef<HTMLButtonElement>(null);
  const columnLayerRef = useRef<HTMLDivElement>(null);
  const columnLayer = useAnchoredLayer({
    open: isColumnPickerOpen,
    onClose: () => setIsColumnPickerOpen(false),
    triggerRef: columnTriggerRef,
    layerRef: columnLayerRef,
    side: 'bottom',
    align: 'end',
  });
  // ioiti-ui: the selection basket says what is selected and what can be done with it: said once.
  const selectedCount = selectionBasket ? 0 : selectedRowIds.size;
  const shouldReduceMotion = useReducedMotionConfig();

  return (
    <div className={cn('px-3.5 py-3 sm:px-7 sm:py-5 border-b border-border/40 space-y-3 sm:space-y-4 select-none', className)}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-4">
        {/* Title or Selection Counter */}
        <div className="flex items-center gap-2.5 min-w-0">
          {title && (
            <h3 className="text-sm font-semibold text-foreground tracking-tight truncate">
              {title}
            </h3>
          )}
          {selectedCount > 0 && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-muted/40 border border-border text-xs text-foreground font-normal tabular-nums">
              {/* ioiti-ui: the dot, the filters on, the boxes, the sorted column and the rows selected in the accent, where the theme has one (accent:). */}
              <span className="size-1.5 rounded-full bg-foreground accent:bg-brand" />
              {/* ioiti-ui: counted in the provider's words. */}
              <Count>{words.selectedCount(selectedCount)}</Count>
            </span>
          )}
        </div>

        {/* Global Search + Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 w-full sm:w-auto">
          {/* Search Input */}
          <div className="relative flex-1 sm:w-64 min-w-0">
            <Search className="size-4 absolute left-2.5 sm:left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            {/* ioiti-ui: a field as the form's Input draws one (its surface, its border, in focus the accent's); named in
                the provider's words, its placeholder no name. */}
            <input
              ref={searchRef}
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              aria-label={words.searchTable}
              placeholder={searchPlaceholder ?? words.searchPlaceholder}
              className={cn(
                'w-full h-8 pl-8 sm:pl-9 pr-7 sm:pr-8 rounded-lg border bg-surface text-base sm:text-sm text-foreground placeholder:text-text-subtle focus:outline-none transition-colors font-sans',
                fieldBorder(false)
              )}
            />
            {/* ioiti-ui: the × is a close button (CLOSE_SM): named, its hint the same words, a target of 24 px (16 px, and
                no name, in EasyUI's), its 12 px icon where it was. Pressed, it goes: the focus back in the search. */}
            {searchTerm && (
              <Hint content={words.clearSearch} className="absolute right-1 sm:right-1.5 top-1/2 -translate-y-1/2">
                <button
                  type="button"
                  aria-label={words.clearSearch}
                  onClick={() => {
                    setSearchTerm('');
                    searchRef.current?.focus();
                  }}
                  className={cn(CLOSE_SM, '[&>svg]:size-3')}
                >
                  <X aria-hidden />
                </button>
              </Hint>
            )}
          </div>

          {/* View Mode Switcher. ioiti-ui: what it does in a Hint, shown on hover, keyboard focus and a tap (a title
              showed on none), and its name the same words, the provider's language's. */}
          <Hint content={viewMode === 'cards' ? words.showAsTable : words.showAsCards}>
            <motion.button
              type="button"
              whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
              onClick={() => setViewMode(viewMode === 'cards' ? 'table' : 'cards')}
              className="grid size-8 place-items-center rounded-lg border border-border bg-surface text-muted-foreground hover:text-foreground hover:border-border-hover transition-colors cursor-pointer shrink-0"
              aria-label={viewMode === 'cards' ? words.showAsTable : words.showAsCards}
            >
              {viewMode === 'cards' ? <List className="size-4" /> : <LayoutGrid className="size-4" />}
            </motion.button>
          </Hint>

          {/* Column Visibility Menu */}
          <div className="relative shrink-0">
            {/* ioiti-ui: its words, its list's name and its heading the provider's language's. */}
            <Hint content={words.columnsShown}>
              <motion.button
                ref={columnTriggerRef}
                type="button"
                whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
                onClick={() => setIsColumnPickerOpen(!isColumnPickerOpen)}
                onKeyDown={columnLayer.onTriggerKeyDown}
                aria-haspopup="dialog"
                aria-controls={isColumnPickerOpen ? columnPickerId : undefined}
                className="grid size-8 place-items-center rounded-lg border border-border bg-surface text-muted-foreground hover:text-foreground hover:border-border-hover transition-colors cursor-pointer"
                aria-label={words.columnsShown}
                aria-expanded={isColumnPickerOpen}
              >
                <SlidersHorizontal className="size-4" />
              </motion.button>
            </Hint>

            {typeof document !== 'undefined' && createPortal(
              // ioiti-ui: arrives and leaves as everything that floats beside its trigger (motion-recipes.ts), as a filter's
              // list does: it was there, then gone, at once.
              <AnimatePresence>
                {isColumnPickerOpen && (
                  <motion.div
                    ref={columnLayerRef}
                    id={columnPickerId}
                    role="dialog"
                    aria-label={words.columnsShown}
                    tabIndex={-1}
                    onKeyDown={columnLayer.onLayerKeyDown}
                    {...motionEntrances.floating(columnLayer.side)}
                    style={{ ...columnLayer.style, transformOrigin: columnLayer.side === 'top' ? 'bottom right' : 'top right' }}
                    className={cn(FLOATING, 'z-50 w-48 overflow-y-auto p-2 font-sans outline-none')}
                  >
                    <div className="text-xs font-medium text-muted-foreground px-2 py-1">
                      {words.columns}
                    </div>
                    <div className="divide-y divide-border/40">
                      {columns.map((col) => {
                        const isVisible = !hiddenColumnIds.has(col.id);
                        return (
                          <label
                            key={col.id}
                            className={cn(MENU_ROW, 'hover:bg-surface-hover')}
                          >
                            <DrawCheckbox
                              checked={isVisible}
                              onChange={() => toggleColumnVisibility(col.id)}
                            />
                            <span className="truncate">{col.header}</span>
                          </label>
                        );
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>,
              document.body,
            )}
          </div>
        </div>
      </div>

      {/* Bulk Action Bar */}
      <AnimatePresence initial={false}>
        {selectedCount > 0 && (
          // ioiti-ui: it unfolds as every part does (motion-recipes.ts).
          <motion.div {...motionEntrances.fold()} className="overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 p-2 sm:p-2.5 rounded-lg bg-surface-raised/30 border border-border/60 text-xs">
              {/* ioiti-ui: the selection and the bulk actions in the provider's words. */}
              <span className="text-xs text-muted-foreground font-normal tabular-nums">
                <Count>{words.bulkSelected(selectedCount)}</Count>
              </span>
              <div className="flex items-center gap-2">
                {onBulkExport && (
                  <motion.button
                    type="button"
                    whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
                    onClick={() => onBulkExport(Array.from(selectedRowIds))}
                    className="flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-border bg-surface hover:bg-surface-hover text-foreground transition-colors text-sm font-normal cursor-pointer"
                  >
                    <Download className="size-4" />
                    <span>{words.exportAction}</span>
                  </motion.button>
                )}
                {onBulkDelete && (
                  <motion.button
                    type="button"
                    whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
                    onClick={() => onBulkDelete(Array.from(selectedRowIds))}
                    className="flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-negative/30 bg-negative/5 hover:bg-negative/10 text-negative transition-colors text-sm font-normal cursor-pointer dark:bg-negative/10 dark:hover:bg-negative/20"
                  >
                    <Trash2 className="size-4" />
                    <span>{words.deleteAction}</span>
                  </motion.button>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export interface DataTableFiltersProps {
  className?: string;
}

// ioiti-ui: what the filters compare a row by in a column (its values as text: one, or each of an array's, a row
// with tags matching an option that any of its tags is), and whether the search finds a row: one rule for the
// rows shown and for the counts of the filters' options.
function filterValues<T>(row: T, column: ColumnDef<T>): string[] {
  const value = column.accessorKey ? row[column.accessorKey] : column.accessorFn ? column.accessorFn(row) : '';
  return Array.isArray(value) ? [...new Set(value.map(String))] : [String(value)];
}

function filterMatches<T>(row: T, column: ColumnDef<T>, chosen: readonly string[]): boolean {
  return filterValues(row, column).some((value) => chosen.includes(value));
}

function searchFinds(row: unknown, query: string): boolean {
  return Object.values(row as Record<string, unknown>).some((value) =>
    typeof value === 'string' || typeof value === 'number' ? String(value).toLowerCase().includes(query) : false
  );
}

/** ioiti-ui: drawn as an on/off pair, or as a list (ColumnDef's filterDisplay). */
function drawnAsToggles(column: ColumnDef<any>): boolean {
  const display = column.filterDisplay ?? 'auto';
  return display === 'toggle' || (display === 'auto' && (column.filterOptions?.length ?? 0) <= 2);
}

// ioiti-ui: a button of the filter group, as Elastic UI's EuiFilterButton: the group's border around it, a
// divider between two, its ends rounded as the group is.
const FILTER_BUTTON =
  'inline-flex h-8 shrink-0 items-center gap-1.5 px-3 text-sm whitespace-nowrap transition-colors cursor-pointer first:rounded-l-[calc(var(--radius-lg)-1px)] last:rounded-r-[calc(var(--radius-lg)-1px)] hover:bg-surface-hover';
const FILTER_BUTTON_IDLE = 'text-muted-foreground hover:text-foreground';
// What is on, in the accent where the theme has one (accent:).
const FILTER_BUTTON_ON = 'text-foreground font-medium accent:text-brand-text';

// ioiti-ui: how many options a list has (subdued), or how many are ticked (bright): EUI's numFilters and
// numActiveFilters.
const FILTER_COUNT = 'inline-grid h-4 min-w-4 place-items-center rounded-full px-1 text-[11px] font-medium tabular-nums';
const FILTER_COUNT_ALL = 'bg-foreground/10 text-foreground';
const FILTER_COUNT_TICKED = 'bg-foreground text-background accent:bg-brand accent:text-brand-foreground';

/** ioiti-ui: from this many options, a list has a search of its own. */
const FILTER_SEARCH_FROM = 8;

/** ioiti-ui: a column's options as buttons of their own, pressed one at a time: an on/off pair (EUI's withNext). */
function FilterToggles<T>({ column }: { column: ColumnDef<T> }) {
  const { activeFilters, setFilter } = useDataTable<T>();
  const words = useMessages().table;
  const chosen = activeFilters[column.id] ?? [];
  return (
    <>
      {column.filterOptions?.map((option) => {
        const pressed = chosen.includes(option.value);
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={pressed}
            // Which column it filters, said to screen readers: the label alone shows it. In the provider's words.
            aria-label={words.filterOption({ column: column.header, option: option.label })}
            onClick={() => setFilter(column.id, pressed ? [] : [option.value])}
            className={cn(FILTER_BUTTON, pressed ? cn(FILTER_BUTTON_ON, 'bg-foreground/[0.06] accent:bg-brand-soft') : FILTER_BUTTON_IDLE)}
          >
            {option.label}
          </button>
        );
      })}
    </>
  );
}

/**
 * ioiti-ui: a column's options in a list that opens from its button (EUI's EuiFilterButton in a popover, with
 * a searchable list): each ticked or not, with the rows it would leave. An anchored layer (src/lib/anchor.ts), as
 * every list beside its button: in document.body (the table's frame cut what overflowed it), under its button or above
 * it where the window has more room, on that side while it is open, following its button as the page scrolls or the
 * window changes size (a phone's keyboard does both), never closed by that. The focus goes in when it opens, on its search, or on its first option when a
 * finger opened it; Escape, or a Tab past its ends, gives it back to the button, and neither reaches a dialog or a
 * sheet around the table (whose own keeping of the focus pulled a Tab in the list back into it); a press elsewhere
 * closes it. It placed itself by hand, its keys half its own.
 */
function FilterList<T>({ column }: { column: ColumnDef<T> }) {
  const { activeFilters, toggleFilter, setFilter, countOptions, countsOptions } = useDataTable<T>();
  // ioiti-ui: its words in the provider's language (`table`: `words` are those typed in its search), its counts in its locale.
  const table = useMessages().table;
  const { formatNumber } = useFormat();
  const options = column.filterOptions ?? [];
  const chosen = activeFilters[column.id] ?? [];
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const id = useId();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  // What pressed the button, and whether a finger opened the list.
  const lastPointer = useRef<string | null>(null);
  const openedByFinger = useRef(false);
  const searchable = options.length >= FILTER_SEARCH_FROM;
  const counts = open ? countOptions(column.id) : {};
  // Every word typed is in the option's label.
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const listed = options.filter((option) => words.every((word) => option.label.toLowerCase().includes(word)));

  const close = () => {
    setOpen(false);
    setQuery('');
  };
  const layer = useAnchoredLayer({
    open,
    onClose: close,
    triggerRef: buttonRef,
    layerRef: panelRef,
    side: 'bottom',
    align: 'start',
    // On the side it opened on as its search shrinks it, or grows it again.
    keepSide: true,
    // Its first control (its search, or its first option); not the search under a finger: a phone's keyboard would
    // open over the list.
    initialFocus: () =>
      openedByFinger.current ? (panelRef.current?.querySelector<HTMLElement>('input[type="checkbox"]') ?? null) : null,
  });

  const clearColumn = () => {
    setFilter(column.id, []);
    // The button pressed goes: the focus stays in the list, on its first option.
    panelRef.current?.querySelector<HTMLInputElement>('input[type="checkbox"]')?.focus();
  };

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={open ? `${id}-list` : undefined}
        onPointerDown={(event) => {
          lastPointer.current = event.pointerType;
        }}
        onClick={() => {
          // A click without a pointer before it is the keyboard's.
          const finger = lastPointer.current === 'touch' || lastPointer.current === 'pen';
          lastPointer.current = null;
          if (open) return close();
          openedByFinger.current = finger;
          setOpen(true);
        }}
        onKeyDown={layer.onTriggerKeyDown}
        className={cn(FILTER_BUTTON, chosen.length > 0 ? FILTER_BUTTON_ON : FILTER_BUTTON_IDLE, open && 'bg-surface-hover')}
      >
        {column.header}
        <span aria-hidden className={cn(FILTER_COUNT, chosen.length > 0 ? FILTER_COUNT_TICKED : FILTER_COUNT_ALL)}>
          {formatNumber(chosen.length > 0 ? chosen.length : options.length)}
        </span>
        <span className="sr-only">
          , {chosen.length > 0 ? table.filterChosen({ chosen: chosen.length, count: options.length }) : table.filterOptionCount(options.length)}
        </span>
        <ChevronDown aria-hidden className={cn('size-4 shrink-0', CHEVRON, open && 'rotate-180')} />
      </button>
      {typeof document !== 'undefined' && createPortal(
        <AnimatePresence>
          {open && (
            <motion.div
              ref={panelRef}
              id={`${id}-list`}
              role="group"
              aria-label={table.filterBy(column.header)}
              // A press on its empty space keeps the focus in it, and its keys with it.
              tabIndex={-1}
              onKeyDown={layer.onLayerKeyDown}
              {...motionEntrances.floating(layer.side)}
              style={{ ...layer.style, transformOrigin: layer.side === 'top' ? 'bottom left' : 'top left' }}
              // 256 px wide, 8 px from each edge of a narrower window.
              className={cn('z-50 flex w-64 max-w-[calc(100vw-1rem)] flex-col overflow-hidden font-sans outline-none select-none', FLOATING)}
            >
              {searchable && (
                <div className="border-b border-border/60 p-2">
                  <div className="relative">
                    <Search aria-hidden className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                    <input
                      type="search"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      aria-label={table.searchOptions(column.header)}
                      placeholder={table.searchPlaceholder}
                      className={cn(
                        'w-full h-8 rounded-lg border bg-surface pl-8 pr-3.5 text-base sm:text-sm text-foreground placeholder:text-text-subtle transition-colors',
                        fieldBorder(false)
                      )}
                    />
                  </div>
                </div>
              )}
              <div className="min-h-0 flex-1 overflow-y-auto p-1.5">
                {listed.length === 0 ? (
                  <p className="px-2 py-3 text-xs text-muted-foreground">{table.noOptionMatches}</p>
                ) : (
                  listed.map((option) => {
                    const ticked = chosen.includes(option.value);
                    const count = counts[option.value] ?? 0;
                    return (
                      <label
                        key={option.value}
                        className={cn(
                          MENU_ROW,
                          'hover:bg-surface-hover',
                          // An option that would leave no row, unless ticked, recedes. ioiti-ui: where the rows it
                          // would leave are known: a page the server gives counts nothing of the others.
                          countsOptions && count === 0 && !ticked ? 'text-muted-foreground' : 'text-foreground'
                        )}
                      >
                        <DrawCheckbox checked={ticked} onChange={() => toggleFilter(column.id, option.value)} />
                        <span className="min-w-0 flex-1 truncate">{option.label}</span>
                        {countsOptions && (
                          <>
                            <span aria-hidden className="tabular-nums text-muted-foreground">
                              {formatNumber(count)}
                            </span>
                            <span className="sr-only">, {table.optionRows(count)}</span>
                          </>
                        )}
                      </label>
                    );
                  })
                )}
              </div>
              {chosen.length > 0 && (
                <div className="border-t border-border/60 p-1.5">
                  <button
                    type="button"
                    onClick={clearColumn}
                    className={cn(MENU_ROW, 'w-full text-left text-muted-foreground hover:bg-surface-hover hover:text-foreground')}
                  >
                    {table.clear}
                  </button>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>,
        document.body
      )}
    </>
  );
}

/**
 * ioiti-ui: the filters as Elastic UI's filter group (EuiFilterGroup, EuiFilterButton), written from its
 * documentation (none of its code): one bar of buttons joined together, a column that filters a button, or an
 * on/off pair; then a way to clear them. EasyUI showed every option of every column at once.
 */
export const DataTableFilters: React.FC<DataTableFiltersProps> = ({ className }) => {
  const { columns, activeFilters, clearFilters } = useDataTable();
  // ioiti-ui: its words in the provider's language.
  const words = useMessages().table;

  const filterableColumns = columns.filter((c) => c.filterable && c.filterOptions && c.filterOptions.length > 0);
  const activeCount = Object.values(activeFilters).reduce((sum, vals) => sum + vals.length, 0);

  if (filterableColumns.length === 0) return null;

  return (
    // ioiti-ui: positioned, so that the filters' words for screen readers (sr-only) stay in the bar that scrolls
    // them: out of it, a filter's beyond the screen stood beyond the page, which then scrolled sideways onto nothing.
    <div className={cn('relative px-4 py-2 sm:px-7 sm:py-2.5 border-b border-border/40 bg-surface-raised/15 flex items-center gap-2 sm:gap-3 text-xs overflow-x-auto scrollbar-none font-sans select-none', className)}>
      <div role="group" aria-label={words.filters} className="flex shrink-0 items-stretch divide-x divide-border/60 rounded-lg border border-border/60 bg-surface-raised/20">
        {filterableColumns.map((col) =>
          drawnAsToggles(col) ? <FilterToggles key={col.id} column={col} /> : <FilterList key={col.id} column={col} />
        )}
      </div>

      {activeCount > 0 && (
        <button
          type="button"
          onClick={clearFilters}
          className="text-xs text-muted-foreground hover:text-foreground transition-colors ml-auto shrink-0 cursor-pointer"
        >
          {words.clearFilters}
        </button>
      )}
    </div>
  );
};

/**
 * ioiti-ui: what an opened row holds, unfolding as it opens and folding as it closes. What pads it is inside it: on it, its
 * padding kept it 48 px high where its height was 0, and it opened and closed by a jump of as much.
 */
function RowDetails({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }) {
  return (
    <motion.div
      {...motionEntrances.fold()}
      style={style}
      data-row-details=""
      className="overflow-hidden"
    >
      {children}
    </motion.div>
  );
}

export interface DataTableContentProps {
  className?: string;
  /** ioiti-ui: what a table without a row says; the provider's language's by default ("Nothing to show"). */
  emptyTitle?: string;
  emptyDescription?: string;
}

// ioiti-ui: its skeleton, its rows, the words for none and for a failure stand in one frame, which glides from the height
// of the one to the other's, what comes fading in.
export const DataTableContent: React.FC<DataTableContentProps> = (props) => {
  const { loading, error, paginatedData } = useDataTable();
  const box = useRef<HTMLDivElement>(null);
  const shown = error ? 'error' : loading ? 'loading' : paginatedData.length === 0 ? 'none' : 'rows';
  const [last, setLast] = useState({ shown, changed: false });
  if (last.shown !== shown) setLast({ shown, changed: true });
  return (
    <div ref={box} className={GLIDES}>
      <Glides box={box} of={shown} />
      <div key={shown} className={cn(last.changed && FADES_IN)}>
        <ShownContent {...props} />
      </div>
    </div>
  );
};

const ShownContent: React.FC<DataTableContentProps> = ({
  className,
  emptyTitle,
  emptyDescription,
}) => {
  // ioiti-ui: its words in the provider's language, its own props given over them.
  const words = useMessages().table;
  const {
    columns,
    data,
    searchTerm,
    activeFilters,
    paginatedData,
    hiddenColumnIds,
    getRowId,
    sortColumn,
    sortDirection,
    handleSort,
    selectable,
    selectedRowIds,
    isRowSelectable,
    toggleRowSelection,
    toggleSelectAll,
    isAllSelected,
    canSelectPage,
    isIndeterminate,
    expandedRowIds,
    toggleRowExpansion,
    renderSubComponent,
    expandOnRowClick,
    rowLabel,
    rowMoment,
    viewMode,
    loading,
    refreshing,
    paging,
    error,
    clearFilters,
  } = useDataTable();
  const live = useContext(LiveTableContext);
  // ioiti-ui: the rows of a live table are drawn by LiveRows (live-rows.tsx), in the element that holds them: a row that
  // comes is marked, the others glide, one that leaves fades.
  const cardsRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLTableSectionElement>(null);
  // ioiti-ui: rows that stay while others come are dimmed, and said busy.
  const busy = refreshing ? { 'aria-busy': true as const } : {};
  const dimmed = cn('transition-opacity', refreshing && 'opacity-60');

  // ioiti-ui: a click on a row opens it, unless it was meant for something inside
  // the row (a link, a button, a box) or it ended a selection of its text.
  const expandOnClick = (rowId: string) =>
    renderSubComponent && expandOnRowClick
      ? (event: React.MouseEvent<HTMLElement>) => {
          const target = event.target as HTMLElement;
          if (target.closest('a, button, input, select, textarea, label, [role="button"], [data-no-row-click]')) return;
          if (window.getSelection?.()?.toString()) return;
          toggleRowExpansion(rowId);
        }
      : undefined;
  const expandLabel = (row: any, isExpanded: boolean) => {
    const name = rowLabel ? rowLabel(row) : null;
    if (name) return isExpanded ? words.closeRow(name) : words.openRow(name);
    return isExpanded ? words.collapseRow : words.expandRow;
  };
  // ioiti-ui: a row's box named after the row, as its arrow is.
  const selectLabel = (row: any, rowId: string) => {
    const name = rowLabel ? rowLabel(row) : null;
    return name ? words.selectRow(name) : words.selectRowById(rowId);
  };

  const visibleColumns = useMemo(
    () => columns.filter((col) => !hiddenColumnIds.has(col.id)),
    [columns, hiddenColumnIds]
  );

  // ioiti-ui: an opened row is as wide as the frame shows, not as the table: in a table wider than its frame, what it
  // draws to its own width (a chart) was drawn as wide as every column and read by scrolling sideways. Measured, as
  // container units would make the frame's width ignore its table wherever it is sized by its content.
  const [frame, setFrame] = useState<HTMLDivElement | null>(null);
  const [frameWidth, setFrameWidth] = useState<number | null>(null);
  useLayoutEffect(() => {
    if (!frame || !renderSubComponent) return;
    const update = () => setFrameWidth(Math.round(frame.clientWidth) || null);
    update();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(update);
    observer.observe(frame);
    return () => observer.disconnect();
  }, [frame, renderSubComponent]);
  // ioiti-ui: it fades on the side where there is more, as every table does (src/lib/fading-edges.ts).
  useLayoutEffect(() => (frame ? watchEdges(frame) : undefined), [frame]);

  // ioiti-ui: what it says while it shows no row (its failure, its loading, none, none found) in the provider's words.
  if (error) {
    return (
      <div className="py-12 px-6 text-center flex flex-col items-center justify-center gap-2 font-sans">
        <AlertCircle className="size-5 text-negative" />
        <p className="text-sm font-semibold text-foreground">{words.loadFailed}</p>
        <p className="text-xs text-muted-foreground max-w-sm">{error}</p>
      </div>
    );
  }

  if (loading) {
    // ioiti-ui: the design's skeleton (seen in both themes: `surface-raised` is darker than the frame in dark, its
    // rows were not seen), and said, as the bell's list says it.
    return (
      <div role="status" aria-label={words.loadingRecords} className="p-6 space-y-3 font-sans">
        {[1, 2, 3, 4, 5].map((i) => (
          <Skeleton key={i} className="h-9 rounded-lg" />
        ))}
      </div>
    );
  }

  if (paginatedData.length === 0) {
    // ioiti-ui: "nothing matches" only when something is being searched or
    // filtered; a table that simply has no row says so in the caller's words.
    // Where the server pages, `data` is the page, empty here: what was asked says which it is.
    const filtering =
      (paging === 'server' || data.length > 0) &&
      (searchTerm.trim() !== '' || Object.values(activeFilters).some((values) => values.length > 0));
    if (!filtering) {
      return (
        <div className="py-10 sm:py-12 px-6 text-center flex flex-col items-center justify-center gap-1.5 font-sans">
          <h4 className="text-sm font-semibold text-foreground text-balance">{emptyTitle ?? words.emptyTitle}</h4>
          {emptyDescription && <p className="text-xs text-muted-foreground max-w-sm text-pretty">{emptyDescription}</p>}
        </div>
      );
    }
    return (
      <div className="py-12 sm:py-16 px-6 text-center flex flex-col items-center justify-center gap-2 font-sans">
        <div className="size-9 rounded-full bg-surface-raised/40 border border-border/60 flex items-center justify-center text-muted-foreground mb-1">
          <Search className="size-4" />
        </div>
        <h4 className="text-sm font-semibold text-foreground">{words.noMatchTitle}</h4>
        <p className="text-xs text-muted-foreground max-w-xs">
          {words.noMatchText}
        </p>
        <button
          type="button"
          onClick={clearFilters}
          className={cn('mt-2 px-3 py-1 rounded-md border border-border bg-surface hover:bg-surface-hover text-sm text-foreground', PRESSABLE)}
        >
          {words.clearFilters}
        </button>
      </div>
    );
  }

  // CARDS VIEW
  if (viewMode === 'cards') {
    return (
      <div ref={cardsRef} {...busy} className={cn('p-3.5 sm:p-6 space-y-2.5 sm:space-y-3 font-sans', dimmed, className)}>
        <LiveRows list={cardsRef} live={live}>
          {paginatedData.map((row, index) => {
            const rowId = getRowId(row, index);
            const isSelected = selectedRowIds.has(rowId);
            const isExpanded = expandedRowIds.has(rowId);
            const primaryCol = visibleColumns[0];
            const primaryVal = primaryCol?.accessorKey
              ? row[primaryCol.accessorKey]
              : primaryCol?.accessorFn
              ? primaryCol.accessorFn(row)
              : null;
            const remainingCols = visibleColumns.slice(1);

            return (
              <LiveRow key={rowId}>
                {/* ioiti-ui: a row all the same, for what marks one (page-return.ts). */}
                <div
                  data-table-card=""
                  data-moment={momentText(rowMoment?.(row))}
                  onClick={expandOnClick(rowId)}
                  className={cn(
                    'rounded-xl border border-border/60 bg-surface/30 p-4 space-y-2.5 sm:space-y-3 transition-colors',
                    isSelected && 'bg-surface-raised/40 border-foreground/30 accent:border-brand',
                    expandOnClick(rowId) && 'cursor-pointer'
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                      {selectable && isRowSelectable(row) && (
                        <DrawCheckbox
                          checked={isSelected}
                          onChange={() => toggleRowSelection(rowId)}
                          aria-label={selectLabel(row, rowId)}
                          className="shrink-0"
                        />
                      )}
                      <span className="font-medium text-sm text-foreground truncate">
                        {primaryCol?.cell
                          ? primaryCol.cell({ row, value: primaryVal })
                          : String(primaryVal ?? '')}
                      </span>
                    </div>

                    {renderSubComponent && (
                      <button
                        type="button"
                        onClick={() => toggleRowExpansion(rowId)}
                        className={cn('p-1 rounded-md text-muted-foreground hover:text-foreground shrink-0', PRESSABLE)}
                        aria-expanded={isExpanded}
                        aria-label={expandLabel(row, isExpanded)}
                      >
                        <ChevronRight className={cn('size-4', CHEVRON, isExpanded && 'rotate-90')} />
                      </button>
                    )}
                  </div>

                  {remainingCols.length > 0 && (
                    <div className="grid grid-cols-2 gap-2.5 sm:gap-3 pt-2.5 sm:pt-3 border-t border-border/40 text-sm">
                      {remainingCols.map((col) => {
                        const value = col.accessorKey
                          ? row[col.accessorKey]
                          : col.accessorFn
                          ? col.accessorFn(row)
                          : null;
                        return (
                          <div key={col.id} className="min-w-0">
                            <span className="text-xs text-muted-foreground block truncate font-normal">
                              {col.header}
                            </span>
                            <div className="text-foreground/80 truncate mt-0.5">
                              {col.cell ? col.cell({ row, value }) : String(value ?? '—')}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* ioiti-ui: it folds as it closes: EasyUI's `exit` was never played, nothing holding what leaves. */}
                  <AnimatePresence initial={false}>
                    {renderSubComponent && isExpanded && (
                      <RowDetails key="details">
                        <div className="pt-2.5 sm:pt-3 border-t border-border/40">{renderSubComponent(row)}</div>
                      </RowDetails>
                    )}
                  </AnimatePresence>
                </div>
              </LiveRow>
            );
          })}
        </LiveRows>
      </div>
    );
  }

  // DESKTOP TABLE VIEW
  return (
    // ioiti-ui: positioned, so that the cells' words for screen readers (sr-only) stay in the frame that scrolls them.
    // ioiti-ui: a thin scrollbar, not none: a table wider than its box says it goes on past the edge.
    <div ref={setFrame} data-table-frame="" {...busy} className={cn('relative overflow-x-auto [scrollbar-width:thin] font-sans', dimmed, className)}>
      <table className="w-full border-collapse text-left font-sans text-sm min-w-[500px] sm:min-w-full">
        <thead>
          <tr className="border-b border-border/40 bg-surface-raised/20 text-xs text-muted-foreground select-none">
            {/* Checkbox Column. ioiti-ui: its box named in the provider's words, as each row's and each arrow. */}
            {selectable && (
              <th className="w-10 sm:w-12 px-3.5 sm:px-6 py-3 sm:py-3.5">
                <DrawCheckbox
                  checked={isAllSelected}
                  indeterminate={isIndeterminate}
                  onChange={toggleSelectAll}
                  disabled={!canSelectPage}
                  aria-label={words.selectAll}
                />
              </th>
            )}

            {/* Expand Column */}
            {renderSubComponent && <th className="w-7 sm:w-8 px-1.5 sm:px-2 py-3 sm:py-3.5" />}

            {/* Data Columns */}
            {visibleColumns.map((col) => {
              const isSorted = sortColumn === col.id;
              return (
                <th
                  key={col.id}
                  style={{ width: col.width }}
                  // ioiti-ui: how a sortable column sorts the rows, for a screen reader.
                  aria-sort={col.sortable ? (isSorted && sortDirection ? (sortDirection === 'asc' ? 'ascending' : 'descending') : 'none') : undefined}
                  className={cn(
                    'px-3.5 sm:px-5 py-3 sm:py-3.5 font-medium whitespace-nowrap',
                    col.align === 'right' && 'text-right',
                    col.align === 'center' && 'text-center'
                  )}
                >
                  {col.sortable ? (
                    <button
                      type="button"
                      onClick={() => handleSort(col.id)}
                      className="inline-flex items-center gap-1.5 text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                    >
                      <span>{col.header}</span>
                      {isSorted ? (
                        sortDirection === 'asc' ? (
                          <ChevronUp className="size-3.5 text-foreground accent:text-brand-text" />
                        ) : (
                          <ChevronDown className="size-3.5 text-foreground accent:text-brand-text" />
                        )
                      ) : (
                        <ChevronsUpDown className="size-3.5 opacity-30 hover:opacity-100" />
                      )}
                    </button>
                  ) : (
                    <span>{col.header}</span>
                  )}
                </th>
              );
            })}
          </tr>
        </thead>

        <tbody ref={bodyRef} data-live={live ? '' : undefined} className="divide-y divide-border/40">
          <LiveRows list={bodyRef} live={live}>
            {paginatedData.map((row, index) => {
              const rowId = getRowId(row, index);
              const isSelected = selectedRowIds.has(rowId);
              const isExpanded = expandedRowIds.has(rowId);

              return (
                <React.Fragment key={rowId}>
                  <LiveRow>
                    <tr
                      data-moment={momentText(rowMoment?.(row))}
                      onClick={expandOnClick(rowId)}
                      className={cn(
                        'transition-colors hover:bg-surface-hover group',
                        isSelected && 'bg-surface-hover accent:bg-brand-soft',
                        expandOnClick(rowId) && 'cursor-pointer',
                        isExpanded && expandOnRowClick && 'bg-surface-raised/25'
                      )}
                    >
                      {/* Checkbox Cell */}
                      {selectable && (
                        <td className="w-10 sm:w-12 px-3.5 sm:px-6 py-3 sm:py-3.5">
                          {isRowSelectable(row) && (
                            <DrawCheckbox
                              checked={isSelected}
                              onChange={() => toggleRowSelection(rowId)}
                              aria-label={selectLabel(row, rowId)}
                            />
                          )}
                        </td>
                      )}

                      {/* Expand Toggle Cell */}
                      {renderSubComponent && (
                        <td className="w-7 sm:w-8 px-1.5 sm:px-2 py-3 sm:py-3.5">
                          <button
                            type="button"
                            onClick={() => toggleRowExpansion(rowId)}
                            className={cn('p-1 rounded-md text-muted-foreground hover:text-foreground', PRESSABLE)}
                            aria-expanded={isExpanded}
                            aria-label={expandLabel(row, isExpanded)}
                          >
                            {/* ioiti-ui: turned by the stylesheet, as every such arrow (CHEVRON), not by a framer-motion part a row. */}
                            <ChevronRight className={cn('size-4', CHEVRON, isExpanded && 'rotate-90')} />
                          </button>
                        </td>
                      )}

                      {/* Data Cells */}
                      {visibleColumns.map((col) => {
                        const value = col.accessorKey
                          ? row[col.accessorKey]
                          : col.accessorFn
                          ? col.accessorFn(row)
                          : null;

                        return (
                          <td
                            key={col.id}
                            className={cn(
                              'px-3.5 sm:px-5 py-3 sm:py-3.5 text-foreground/80 whitespace-nowrap',
                              col.align === 'right' && 'text-right tabular-nums',
                              col.align === 'center' && 'text-center'
                            )}
                          >
                            {col.cell ? col.cell({ row, value }) : String(value ?? '')}
                          </td>
                        );
                      })}
                    </tr>
                  </LiveRow>

                  {/* Sub-component Expansion Drawer. ioiti-ui: it folds as it closes, its row kept until it has. */}
                  <AnimatePresence initial={false}>
                    {renderSubComponent && isExpanded && (
                      <LiveRow key="details" marks={false}>
                        <tr className="bg-surface-raised/15">
                          <td colSpan={visibleColumns.length + (selectable ? 2 : 1)} className="p-0 border-b border-border/40">
                            {/* ioiti-ui: held at the frame's left edge while the table scrolls under it, at its width. */}
                            <RowDetails style={frameWidth ? { position: 'sticky', left: 0, width: frameWidth } : undefined}>
                              <div className="p-3.5 sm:p-6 border-t border-border/40">{renderSubComponent(row)}</div>
                            </RowDetails>
                          </td>
                        </tr>
                      </LiveRow>
                    )}
                  </AnimatePresence>
                </React.Fragment>
              );
            })}
          </LiveRows>
        </tbody>
      </table>
    </div>
  );
};

export interface DataTablePaginationProps {
  pageSizeOptions?: number[];
  className?: string;
}

// ioiti-ui: a page's button: a control's surface and border, half its strength where it leads nowhere (DISABLED).
const PAGE_BUTTON = cn(
  'p-1.5 rounded-md border border-border bg-surface text-muted-foreground hover:text-foreground hover:border-border-hover transition-colors cursor-pointer',
  DISABLED
);

// ioiti-ui: a word said with marks where its values go, each mark then drawn as its value: the figures of the count keep
// their own spans wherever the provider's language puts them.
const RANGE_MARK = '\uE000';
const TOTAL_MARK = '\uE001';

function Marked({ said, values }: { said: string; values: Record<string, React.ReactNode> }) {
  return (
    <>
      {said.split(/([\uE000\uE001])/).map((part, at) => (
        <React.Fragment key={at}>{values[part] ?? part}</React.Fragment>
      ))}
    </>
  );
}

export const DataTablePagination: React.FC<DataTablePaginationProps> = ({
  pageSizeOptions = [5, 10, 20, 50],
  className,
}) => {
  const {
    currentPage,
    setCurrentPage,
    pageSize,
    setPageSize,
    totalPages,
    totalFilteredCount,
    loading,
    partial,
  } = useDataTable();
  const shouldReduceMotion = useReducedMotionConfig();
  // ioiti-ui: its words in the provider's language, its count in its locale.
  const words = useMessages().table;
  const { formatNumber } = useFormat();

  const startRecord = totalFilteredCount === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endRecord = Math.min(currentPage * pageSize, totalFilteredCount);

  return (
    <>
    {/* ioiti-ui: the table holds only some of the rows there are: said, with the page's own words and the way to more. */}
    {partial && !loading && (
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 border-t border-border/40 px-4 py-2.5 text-xs text-muted-foreground sm:px-7">
        <p className="min-w-0 tabular-nums">
          {words.partial({ loaded: formatNumber(partial.loaded), total: formatNumber(partial.total) })}
          {partial.note ? <> {partial.note}</> : null}
        </p>
        {partial.onLoadMore && (
          <button
            type="button"
            onClick={partial.onLoadMore}
            disabled={partial.loadingMore}
            aria-busy={partial.loadingMore || undefined}
            className={cn('rounded-md border border-border bg-surface px-2.5 py-1 text-xs text-foreground hover:bg-surface-hover', PRESSABLE)}
          >
            {partial.loadingMore ? words.loadingMore : words.loadMore}
          </button>
        )}
      </div>
    )}
    <div
      className={cn(
        'px-4 py-3 sm:px-7 sm:py-4 border-t border-border/40 bg-surface/30 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3 text-xs font-sans select-none',
        className
      )}
    >
      {/* Count Indicator. ioiti-ui: while the records load, no count of what was there before (or of none). */}
      <div className="text-muted-foreground tabular-nums">
        {loading ? (
          words.loading
        ) : (
          <Marked
            said={words.showing({ range: RANGE_MARK, total: TOTAL_MARK, count: totalFilteredCount })}
            values={{
              [RANGE_MARK]: (
                <span className="text-foreground font-medium">
                  {formatNumber(startRecord)}–{formatNumber(endRecord)}
                </span>
              ),
              [TOTAL_MARK]: <span className="text-foreground font-medium">{formatNumber(totalFilteredCount)}</span>,
            }}
          />
        )}
      </div>

      {/* Pagination Controls */}
      <div className="flex items-center justify-between sm:justify-end gap-2 sm:gap-4">
        {/* Page Size Selector */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <span className="text-muted-foreground hidden sm:inline">{words.rowsPerPageLabel}</span>
          <select
            value={pageSize}
            onChange={(e) => setPageSize(Number(e.target.value))}
            aria-label={words.rowsPerPage}
            className={cn(
              'h-8 px-2.5 rounded-lg border bg-surface text-foreground text-base sm:text-sm focus:outline-none transition-colors cursor-pointer font-sans',
              fieldBorder(false)
            )}
          >
            {/* ioiti-ui: the page's size among them, given or not: a select shows its first option for a value it lacks. */}
            {(pageSizeOptions.includes(pageSize) ? pageSizeOptions : [...pageSizeOptions, pageSize].sort((a, b) => a - b)).map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>

        {/* Page Nav Buttons. ioiti-ui: named in the provider's words, as the list of page sizes is. */}
        <div className="flex items-center gap-1 shrink-0">
          <motion.button
            type="button"
            whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
            onClick={() => setCurrentPage(1)}
            disabled={loading || currentPage <= 1}
            aria-label={words.firstPage}
            className={PAGE_BUTTON}
          >
            <ChevronsLeft className="size-3.5" />
          </motion.button>
          <motion.button
            type="button"
            whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
            onClick={() => setCurrentPage(currentPage - 1)}
            disabled={loading || currentPage <= 1}
            aria-label={words.previousPage}
            className={PAGE_BUTTON}
          >
            <ChevronLeft className="size-3.5" />
          </motion.button>

          <span className="px-2 text-foreground/90 text-xs tabular-nums font-normal">
            {currentPage}/{totalPages || 1}
          </span>

          <motion.button
            type="button"
            whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
            onClick={() => setCurrentPage(currentPage + 1)}
            disabled={loading || currentPage >= totalPages}
            aria-label={words.nextPage}
            className={PAGE_BUTTON}
          >
            <ChevronRight className="size-3.5" />
          </motion.button>
          <motion.button
            type="button"
            whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
            onClick={() => setCurrentPage(totalPages)}
            disabled={loading || currentPage >= totalPages}
            aria-label={words.lastPage}
            className={PAGE_BUTTON}
          >
            <ChevronsRight className="size-3.5" />
          </motion.button>
        </div>
      </div>
    </div>
    </>
  );
};

// =============================================================================
// ROOT COMPOUND CONTAINER & CONTEXT PROVIDER
// =============================================================================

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
  sort: { column: string; direction: 'asc' | 'desc' } | null;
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

export function DataTable<T = any>({
  data,
  columns,
  getRowId = (row: any, i) => row.id || `row-${i}`,
  defaultPageSize = 10,
  defaultViewMode = 'auto',
  accentColor,
  selectable = true,
  selectedRowIds: heldSelection,
  onSelectionChange,
  isRowSelectable = () => true,
  selectionBasket,
  renderSubComponent,
  initialSearch = '',
  initialExpandedRowIds,
  initialFilters,
  state: heldState,
  onStateChange,
  expandOnRowClick = false,
  singleExpand = false,
  rowLabel,
  rowMoment,
  // ioiti-ui: `loading`, the package's word for content not there yet, where EasyUI's said `isLoading`.
  loading,
  refreshing,
  live = false,
  removal,
  error,
  paging = 'client',
  total,
  totalNote,
  onLoadMore,
  loadingMore = false,
  filterCounts,
  className,
  children,
}: DataTableProps<T>) {
  const server = paging === 'server';
  // ioiti-ui: a page that asks the server for its pages gives what the table cannot work out.
  if (server && (total === undefined || !onStateChange)) devWarn('data-table-server');
  if (live && data.length > 0 && getRowId(data[0], 0) === 'row-0') devWarn('live-rows-ids');
  const [viewMode, setViewMode] = useState<DataTableViewMode>(() => {
    if (defaultViewMode === 'auto') {
      if (typeof window !== 'undefined' && window.innerWidth < 640) {
        return 'cards';
      }
      return 'table';
    }
    return defaultViewMode;
  });

  useEffect(() => {
    if (defaultViewMode !== 'auto') return;
    const handleResize = () => {
      setViewMode((prev) => {
        const isMobile = window.innerWidth < 640;
        if (isMobile && prev === 'table') return 'cards';
        if (!isMobile && prev === 'cards') return 'table';
        return prev;
      });
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [defaultViewMode]);
  // ioiti-ui: the search, filters, sort and page the page holds when it does, the table's own otherwise; each change
  // told to the page either way.
  const [ownState, setOwnState] = useState<DataTableState>(() => ({
    search: initialSearch,
    filters: initialFilters ?? {},
    sort: null,
    page: 1,
  }));
  const tableState = heldState ?? ownState;
  const changeState = (change: Partial<DataTableState>) => {
    const next = { ...tableState, ...change };
    if (!heldState) setOwnState(next);
    onStateChange?.(next);
  };
  const sortColumn = tableState.sort?.column ?? null;
  const sortDirection: SortDirection = tableState.sort?.direction ?? null;
  const searchTerm = tableState.search;
  const activeFilters = tableState.filters;
  const [ownSelection, setOwnSelection] = useState<ReadonlySet<string>>(new Set());
  // ioiti-ui: the page's selection when it holds one, the table's own otherwise.
  const selectedRowIds: ReadonlySet<string> = heldSelection ?? ownSelection;
  const setSelectedRowIds = (change: (prev: ReadonlySet<string>) => Set<string>) => {
    if (heldSelection && onSelectionChange) onSelectionChange(change(heldSelection));
    else setOwnSelection((prev) => change(prev));
  };
  const [expandedRowIds, setExpandedRowIds] = useState<Set<string>>(() => new Set(initialExpandedRowIds));
  const [hiddenColumnIds, setHiddenColumnIds] = useState<Set<string>>(
    () => new Set(columns.filter((column) => column.defaultHidden).map((column) => column.id))
  );
  const currentPage = tableState.page;
  const setCurrentPage = (page: number) => changeState({ page });
  // ioiti-ui: the page's size is part of what the reader chose, held by the page with the rest: a page that asks the
  // server needs it to ask. A new size shows its first page, told in the one change.
  const pageSize = tableState.pageSize ?? defaultPageSize;
  const setPageSize = (size: number) => changeState({ pageSize: size, page: 1 });

  // ioiti-ui: what is found is shown from its first page, wherever the reader was.
  const setSearchTerm = (term: string) => changeState({ search: term, page: 1 });

  const handleSort = (columnId: string) => {
    if (sortColumn !== columnId) changeState({ sort: { column: columnId, direction: 'asc' } });
    else if (sortDirection === 'asc') changeState({ sort: { column: columnId, direction: 'desc' } });
    else changeState({ sort: null });
  };

  const toggleFilter = (columnId: string, value: string) => {
    const existing = activeFilters[columnId] || [];
    const updated = existing.includes(value) ? existing.filter((v) => v !== value) : [...existing, value];
    changeState({ filters: { ...activeFilters, [columnId]: updated }, page: 1 });
  };

  const clearFilters = () => changeState({ filters: {}, search: '', page: 1 });

  // ioiti-ui: a column's filter set at once: an option of a pair pressed, the other let go; a list cleared.
  const setFilter = (columnId: string, values: string[]) => changeState({ filters: { ...activeFilters, [columnId]: values }, page: 1 });

  // ioiti-ui: the rows each option of a column's filter would leave: the search and the other columns'
  // filters as they are, this column's own left out, its options being alternatives to one another.
  const countOptions = (columnId: string) => {
    // ioiti-ui: the server's counts where it pages: the table holds one page, which counts nothing.
    if (server) return filterCounts?.[columnId] ?? {};
    const counts: Record<string, number> = {};
    const column = columns.find((c) => c.id === columnId);
    if (!column) return counts;
    const query = searchTerm.toLowerCase();
    const others = Object.entries(activeFilters).flatMap(([id, values]) => {
      const other = id !== columnId && values.length > 0 ? columns.find((c) => c.id === id) : undefined;
      return other ? [{ column: other, values }] : [];
    });
    for (const row of data) {
      if (searchTerm.trim() && !searchFinds(row, query)) continue;
      if (!others.every((other) => filterMatches(row, other.column, other.values))) continue;
      for (const value of filterValues(row, column)) counts[value] = (counts[value] ?? 0) + 1;
    }
    return counts;
  };

  const toggleRowSelection = (id: string) => {
    setSelectedRowIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleRowExpansion = (id: string) => {
    setExpandedRowIds((prev) => {
      if (singleExpand) return prev.has(id) ? new Set() : new Set([id]);
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleColumnVisibility = (columnId: string) => {
    setHiddenColumnIds((prev) => {
      const next = new Set(prev);
      if (next.has(columnId)) next.delete(columnId);
      else next.add(columnId);
      return next;
    });
  };

  const filteredData = useMemo(() => {
    // ioiti-ui: the server's page is shown as it is: it searched, filtered and sorted already.
    if (server) return data;
    let result = [...data];

    // ioiti-ui: the search's and the filters' rules shared with the counts of the filters' options.
    if (searchTerm.trim()) {
      const query = searchTerm.toLowerCase();
      result = result.filter((row) => searchFinds(row, query));
    }

    Object.entries(activeFilters).forEach(([colId, filterVals]) => {
      if (filterVals.length === 0) return;
      const col = columns.find((c) => c.id === colId);
      if (!col) return;

      result = result.filter((row) => filterMatches(row, col, filterVals));
    });

    if (sortColumn && sortDirection) {
      const col = columns.find((c) => c.id === sortColumn);
      if (col) {
        result.sort((a, b) => {
          const aVal = col.accessorKey
            ? a[col.accessorKey]
            : col.accessorFn
            ? col.accessorFn(a)
            : '';
          const bVal = col.accessorKey
            ? b[col.accessorKey]
            : col.accessorFn
            ? col.accessorFn(b)
            : '';

          if (aVal === bVal) return 0;
          if (aVal === null || aVal === undefined) return 1;
          if (bVal === null || bVal === undefined) return -1;

          const comparison = aVal > bVal ? 1 : -1;
          return sortDirection === 'asc' ? comparison : -comparison;
        });
      }
    }

    return result;
  }, [server, data, columns, searchTerm, activeFilters, sortColumn, sortDirection]);

  // ioiti-ui: where the server pages, the count is its own, and `data` is the page.
  const totalFilteredCount = server ? (total ?? data.length) : filteredData.length;
  const totalPages = Math.ceil(totalFilteredCount / pageSize);
  const paginatedData = useMemo(() => {
    if (server) return filteredData;
    const start = (currentPage - 1) * pageSize;
    return filteredData.slice(start, start + pageSize);
  }, [server, filteredData, currentPage, pageSize]);

  // ioiti-ui: a page past the last (rows went, a filter left fewer) shows the last one, and the page is told: it
  // showed "nothing matches" over rows that were there. Not while rows are on their way, their count not known yet.
  const pastTheEnd = !loading && !refreshing && totalPages >= 1 && currentPage > totalPages;
  useEffect(() => {
    if (pastTheEnd) changeState({ page: totalPages });
    // The change is told once, when the page falls past the end; `changeState` is made again at each render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pastTheEnd, totalPages]);

  // ioiti-ui: only the rows that can be selected.
  const currentPageIds = useMemo(
    () => paginatedData.flatMap((row, i) => (isRowSelectable(row) ? [getRowId(row, i)] : [])),
    [paginatedData, getRowId, isRowSelectable]
  );
  // ioiti-ui: every row the search and the filters leave that can be selected, on every page: the basket's "All".
  const selectableIds = useMemo(
    () => filteredData.flatMap((row, i) => (isRowSelectable(row) ? [getRowId(row, i)] : [])),
    [filteredData, getRowId, isRowSelectable]
  );
  const allSelectableSelected = selectableIds.length > 0 && selectableIds.every((id) => selectedRowIds.has(id));
  const toggleAllSelectable = () => {
    setSelectedRowIds((prev) => {
      const next = new Set(prev);
      selectableIds.forEach((id) => (allSelectableSelected ? next.delete(id) : next.add(id)));
      return next;
    });
  };
  const selectedOnCurrentPage = currentPageIds.filter((id) => selectedRowIds.has(id));
  const isAllSelected = currentPageIds.length > 0 && selectedOnCurrentPage.length === currentPageIds.length;
  const isIndeterminate = selectedOnCurrentPage.length > 0 && !isAllSelected;

  const toggleSelectAll = () => {
    setSelectedRowIds((prev) => {
      const next = new Set(prev);
      if (isAllSelected) {
        currentPageIds.forEach((id) => next.delete(id));
      } else {
        currentPageIds.forEach((id) => next.add(id));
      }
      return next;
    });
  };

  const contextValue: DataTableContextValue<T> = {
    data,
    columns,
    getRowId,
    viewMode,
    setViewMode,
    sortColumn,
    sortDirection,
    handleSort,
    searchTerm,
    setSearchTerm,
    activeFilters,
    toggleFilter,
    clearFilters,
    setFilter,
    countOptions,
    selectable,
    selectedRowIds,
    isRowSelectable,
    selectionBasket,
    toggleRowSelection,
    toggleSelectAll,
    isAllSelected,
    canSelectPage: currentPageIds.length > 0,
    isIndeterminate,
    expandedRowIds,
    toggleRowExpansion,
    renderSubComponent,
    expandOnRowClick,
    rowLabel,
    rowMoment,
    hiddenColumnIds,
    toggleColumnVisibility,
    currentPage,
    setCurrentPage,
    pageSize,
    setPageSize,
    totalPages,
    totalFilteredCount,
    paginatedData,
    paging,
    partial:
      !server && total !== undefined && total > data.length
        ? { loaded: data.length, total, note: totalNote, onLoadMore, loadingMore }
        : undefined,
    countsOptions: !server || filterCounts !== undefined,
    loading,
    refreshing,
    error,
    accentColor,
  };
  const liveRows = live || removal
    ? {
        quiet: !live,
        removal,
        view: JSON.stringify([searchTerm, activeFilters, tableState.sort, currentPage, pageSize]),
        server,
        asking: loadingMore,
        busy: Boolean(refreshing),
        among: server ? undefined : new Set(filteredData.map(getRowId)),
      }
    : undefined;

  return (
    <DataTableContext.Provider value={contextValue}>
      <div
        style={{
          ...(accentColor ? ({ '--accent-custom': accentColor } as React.CSSProperties) : {}),
        }}
        className={cn(
          // ioiti-ui: glass under the glass material, as a panel; its column list floats (glass-float).
          SECTION, 'w-full font-sans text-foreground overflow-hidden transition-colors',
          className
        )}
      >
        <LiveTableContext.Provider value={liveRows}>
          {children || (
            <>
              <DataTableToolbar />
              <DataTableFilters />
              <DataTableContent />
              <DataTablePagination />
            </>
          )}
        </LiveTableContext.Provider>
      </div>
      {/* ioiti-ui: after the frame, not in it: its overflow would hold the basket, which sticks to the bottom of the screen. */}
      {selectionBasket && selectable && (
        <SelectionBasket
          mode="sticky"
          className="mt-2"
          selectedCount={selectedRowIds.size}
          totalCount={selectableIds.length}
          allSelected={allSelectableSelected}
          onSelectAll={toggleAllSelectable}
          onClearSelection={() => setSelectedRowIds(() => new Set())}
          actions={selectionBasket.actions}
          noun={selectionBasket.noun}
          linkComponent={selectionBasket.linkComponent}
        />
      )}
    </DataTableContext.Provider>
  );
}

// =============================================================================
// STANDALONE CONVENIENCE COMPONENT
// =============================================================================

export interface AdvancedDataTableProps<T = any> extends DataTableProps<T> {
  title?: string;
  searchPlaceholder?: string;
  /** ioiti-ui: what to say when there is no row at all (as opposed to none matching a search). */
  emptyTitle?: string;
  emptyDescription?: string;
  onBulkDelete?: (selectedIds: string[]) => void;
  onBulkExport?: (selectedIds: string[]) => void;
}

export function AdvancedDataTable<T = any>({
  data,
  columns,
  title,
  searchPlaceholder,
  emptyTitle,
  emptyDescription,
  onBulkDelete,
  onBulkExport,
  ...props
}: AdvancedDataTableProps<T>) {
  return (
    <DataTable data={data} columns={columns} {...props}>
      <DataTableToolbar
        title={title}
        searchPlaceholder={searchPlaceholder}
        onBulkDelete={onBulkDelete}
        onBulkExport={onBulkExport}
      />
      <DataTableFilters />
      <DataTableContent emptyTitle={emptyTitle} emptyDescription={emptyDescription} />
      <DataTablePagination />
    </DataTable>
  );
}
