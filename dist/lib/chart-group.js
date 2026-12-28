// The moment read in one chart, and the stretch of time chosen in it, for the charts beside it: a store of its own, so that
// a moment draws the charts again and nothing around them.
import { createContext, useCallback, useContext, useSyncExternalStore } from 'react';
import { useActivePlace } from './chart-primitives.js';
export function createReadStore() {
    let at = null;
    let during = null;
    const heard = new Set();
    return {
        read: () => at,
        during: () => during,
        subscribe: (told) => {
            heard.add(told);
            return () => heard.delete(told);
        },
        set: (moment, stretch) => {
            const next = moment === null ? null : (stretch ?? { from: moment, to: moment });
            if (Object.is(at, moment) && during?.from === next?.from && during?.to === next?.to)
                return;
            [at, during] = [moment, next];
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
/** What a point of a line stands for: up to half a step on each side; past an end, as much as on its other side. */
export function aroundPlace(places, index) {
    const at = places[index];
    const [before, after] = [places[index - 1], places[index + 1]].map((other) => (other === undefined ? null : Math.abs(other - at) / 2));
    return { from: at - (before ?? after ?? 0), to: at + (after ?? before ?? 0) };
}
const NEVER = () => () => { };
/** The place a chart reads: its own, or in a `ChartGroup` the one of the moment read in any of them. */
export function useReadPlace(places) {
    const store = useContext(ChartGroupContext)?.store;
    const own = useActivePlace(places.length);
    const shared = useSyncExternalStore(store?.subscribe ?? NEVER, () => (store ? placeFor(places, store.read()) : null), () => null);
    const setShared = useCallback((next) => {
        const to = typeof next === 'function' ? next(placeFor(places, store?.read() ?? null)) : next;
        if (to === null || places[to] === undefined)
            store?.set(null);
        else
            store?.set(places[to], aroundPlace(places, to));
    }, [places, store]);
    return store ? [shared, setShared] : own;
}
