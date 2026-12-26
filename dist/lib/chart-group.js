// The moment read in one chart, and the stretch of time chosen in it, for the charts beside it: a store of its own, so that
// a moment draws the charts again and nothing around them.
import { createContext, useCallback, useContext, useSyncExternalStore } from 'react';
import { useActivePlace } from './chart-primitives.js';
export function createReadStore() {
    let at = null;
    const heard = new Set();
    return {
        read: () => at,
        subscribe: (told) => {
            heard.add(told);
            return () => heard.delete(told);
        },
        set: (moment) => {
            if (Object.is(at, moment))
                return;
            at = moment;
            for (const told of heard)
                told();
        },
    };
}
export const ChartGroupContext = createContext(null);
/** The index of the place nearest *at*, in places sorted. */
export function nearestOf(places, at) {
    let low = 0;
    let high = places.length - 1;
    while (low < high) {
        const middle = (low + high) >> 1;
        if (places[middle] < at)
            low = middle + 1;
        else
            high = middle;
    }
    return low > 0 && at - places[low - 1] < places[low] - at ? low - 1 : low;
}
/** The place that stands for *at* read in another chart: the nearest, unless it is further than half a step away. */
export function placeFor(places, at) {
    if (at === null || places.length === 0)
        return null;
    const near = nearestOf(places, at);
    if (places[near] === at)
        return near;
    const beside = at < places[near] ? places[near - 1] : places[near + 1];
    // Past an end, a step as long as the one before it.
    const step = beside === undefined ? Math.abs(places[near] - (places[near === 0 ? 1 : near - 1] ?? places[near])) : Math.abs(places[near] - beside);
    return Math.abs(places[near] - at) <= step / 2 ? near : null;
}
const NEVER = () => () => { };
/** The place a chart reads: its own, or in a `ChartGroup` the one of the moment read in any of them. */
export function useReadPlace(places) {
    const store = useContext(ChartGroupContext)?.store;
    const own = useActivePlace(places.length);
    const shared = useSyncExternalStore(store?.subscribe ?? NEVER, () => (store ? placeFor(places, store.read()) : null), () => null);
    const setShared = useCallback((next) => {
        const to = typeof next === 'function' ? next(placeFor(places, store?.read() ?? null)) : next;
        store?.set(to === null ? null : (places[to] ?? null));
    }, [places, store]);
    return store ? [shared, setShared] : own;
}
