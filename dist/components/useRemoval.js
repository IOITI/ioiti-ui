import { useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { UndoContext } from './toast-context.js';
const idOf = (item) => String(item.id);
const without = (keys, gone) => new Set([...keys].filter((key) => !gone.has(key)));
/**
 * Removes with the time to undo: the item leaves the page at once, a toast offers to undo it, and `onRemove` is called when
 * its time is up, when the toast is closed, or as another item is removed. Undone, it comes back to its place. Draw
 * `kept(items)`, and give `removal={removal}` to the list (`DataTable`, `TableBody`, `LiveList`, `ItemList`): the row alone
 * fades and the others close up. The toast is ToastProvider's: it stays as the page changes. Nothing is removed if the
 * application is closed before.
 */
export function useRemoval(options) {
    const offer = useContext(UndoContext);
    if (!offer)
        throw new Error('useRemoval must be used inside <ToastProvider>');
    const given = useRef(options);
    useEffect(() => {
        given.current = options;
    });
    const [{ hidden, back }, setState] = useState({ hidden: new Set(), back: null });
    // Removed for good: forgotten once the data no longer has them, so that one added again is shown.
    const settled = useRef(new Set());
    const absent = useRef(new Set());
    useEffect(() => {
        if (absent.current.size === 0)
            return;
        const gone = absent.current;
        absent.current = new Set();
        for (const key of gone)
            settled.current.delete(key);
        setState((now) => ({ ...now, hidden: without(now.hidden, gone) }));
    });
    const remove = useCallback((item) => {
        const { title, description, duration = 8000, getKey = idOf } = given.current;
        const key = getKey(item);
        const bringBack = () => setState((now) => ({ hidden: without(now.hidden, new Set([key])), back: key }));
        settled.current.delete(key);
        setState((now) => ({ hidden: new Set([...now.hidden, key]), back: null }));
        offer({
            title: typeof title === 'function' ? title(item) : title,
            description,
            duration,
            onUndo: bringBack,
            onEnd: async () => {
                try {
                    await given.current.onRemove(item);
                }
                catch {
                    return bringBack();
                }
                settled.current.add(key);
                setState((now) => ({ ...now }));
            },
        });
    }, [offer]);
    return useMemo(() => {
        // The same list for the same items, drawn again: a table given it does not start over.
        const known = new WeakMap();
        const kept = (items) => {
            const { getKey = idOf } = given.current;
            if (hidden.size === 0)
                return items;
            const keys = new Set(items.map(getKey));
            for (const key of settled.current)
                if (hidden.has(key) && !keys.has(key))
                    absent.current.add(key);
            const left = known.get(items) ?? items.filter((item) => !hidden.has(getKey(item)));
            known.set(items, left);
            return left;
        };
        return { hidden, back, remove, kept };
    }, [hidden, back, remove]);
}
