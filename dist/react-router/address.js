// The address as a page's state, on React Router: a value of the page (a tab, a range of days, a table's search and
// page) kept in the address's query, read from it at each render and written back to it, with no copy to keep in step.
import { useCallback, useContext, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { param, readTableState, writeTableState } from '../lib/address.js';
import { useDebounced } from '../lib/use-debounced.js';
import { createPendingAddress, PendingAddressContext } from './address-context.js';
/**
 * The address's query (`?status=closed&page=2`), and the way to change some of its names: the others are kept, and so
 * is the part of the page it shows (`#trades`). Two changes made in the same moment both land, from two hooks too
 * under RouterRoot. A change takes the address's place in the history by default (`history: 'push'` keeps it).
 */
export function useAddress() {
    const location = useLocation();
    const navigate = useNavigate();
    // RouterRoot's, shared by every hook under it; else this hook's own.
    const shared = useContext(PendingAddressContext);
    const [own] = useState(createPendingAddress);
    const pending = shared ?? own;
    const params = useMemo(() => new URLSearchParams(location.search), [location.search]);
    // Read when a change is made, not when it was drawn: a handler drawn before the address last moved still writes
    // into today's.
    const at = useRef(location);
    useLayoutEffect(() => {
        at.current = location;
    }, [location]);
    const update = useCallback((change, { history = 'replace' } = {}) => {
        const { search, hash } = at.current;
        const before = pending.read();
        const next = new URLSearchParams(before && before.from === search ? before.params : search);
        if (typeof change === 'function')
            change(next);
        else {
            for (const [name, value] of Object.entries(change)) {
                next.delete(name);
                if (value === null || value === undefined)
                    continue;
                for (const each of typeof value === 'string' ? [value] : value)
                    next.append(name, each);
            }
        }
        pending.write({ from: search, params: next });
        const query = next.toString();
        void navigate({ search: query ? `?${query}` : '', hash }, { replace: history !== 'push', preventScrollReset: true });
    }, [navigate, pending]);
    return [params, update];
}
/**
 * One value of the page kept under one name of the address, read by its codec (`param.oneOf`, `param.number`,
 * `param.range`…): the value, the way to set it, and the link to the page with another (for a tab drawn as a link).
 * Its default is not written. Give a codec made once, outside the component.
 */
export function useAddressParam(name, codec) {
    const [params, update] = useAddress();
    const { pathname } = useLocation();
    const values = params.getAll(name);
    const key = values.join('\u0000');
    // Read again only when what the name holds changes: an object (a range) keeps its identity from one render to the next.
    // oxlint-disable-next-line react-hooks/exhaustive-deps -- the values are read through `key`, their text
    const value = useMemo(() => codec.read(values), [key, codec]);
    const setValue = useCallback((next, options) => update({ [name]: codec.write(next) }, options), [update, name, codec]);
    const hrefOf = useCallback((next) => {
        const query = new URLSearchParams(params);
        query.delete(name);
        for (const each of codec.write(next))
            query.append(name, each);
        const text = query.toString();
        return text ? `${pathname}?${text}` : pathname;
    }, [params, name, codec, pathname]);
    return [value, setValue, hrefOf];
}
/**
 * A range of days kept in the address, as DateRangeFilter gives and takes it: so many of the last days kept as such
 * (`period=30`, the same days again tomorrow), all time (`period=all`), or days of its own (`period=2026-10-01..2026-10-31`).
 */
export function useAddressRange(name = 'period', options = {}) {
    const { default: fallback, today } = options;
    const presets = options.presets?.join(',');
    // oxlint-disable-next-line react-hooks/exhaustive-deps -- the presets are read through their text
    const codec = useMemo(() => param.range({ default: fallback, presets: options.presets, today }), [fallback, presets, today]);
    const [range, setRange] = useAddressParam(name, codec);
    return [range, setRange];
}
const sameFilters = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const sameSort = (a, b) => a?.column === b?.column && a?.direction === b?.direction;
/**
 * A data table's search, filters, sort, page and size kept in the address (`?q=…&status=late&sort=amount&order=asc&page=3`):
 * a reload, the browser's Back or a link sent shows the same rows, with no table drawn again to follow it. Another search,
 * filter or sort goes back to the first page. `asked` is what the page fetches by.
 */
export function useAddressTable({ pause = 250, ...options }) {
    const [params, update] = useAddress();
    const filters = options.filters?.join(',');
    const { pageSize, search } = options;
    // oxlint-disable-next-line react-hooks/exhaustive-deps -- the filters are read through their text
    const how = useMemo(() => options, [filters, pageSize, search]);
    const state = useMemo(() => readTableState(params, how), [params, how]);
    const onStateChange = useCallback((next) => {
        const restart = next.search !== state.search || !sameFilters(next.filters, state.filters) || !sameSort(next.sort, state.sort);
        const written = restart ? { ...next, page: 1 } : next;
        update((query) => {
            const table = writeTableState(query, written, how);
            for (const name of [...query.keys()])
                query.delete(name);
            for (const [name, value] of table)
                query.append(name, value);
        });
    }, [update, state, how]);
    const settled = useDebounced(state, pause);
    // While a search is being typed, what was asked stays asked; a page, a sort or a filter chosen asks at once.
    const asked = state.search === settled.search ? state : settled;
    return { state, onStateChange, asked };
}
