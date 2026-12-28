import { createContext, useContext, useEffect, useImperativeHandle, useRef } from 'react';
import { devWarn } from '../lib/dev.js';
/** The application's (IoitiProvider's), or none around it. */
export const ShortcutsContext = createContext(null);
/**
 * A control with a key of its own (`shortcut`), which presses it while it is there: the ref to give it, the one it was given
 * served by it. *drawn* tells one element from another, where the control may be drawn as either.
 */
export function useOwnKey(keys, ref, drawn) {
    const registry = useContext(ShortcutsContext);
    const held = useRef(null);
    // oxlint-disable-next-line react-hooks/exhaustive-deps -- another element drawn is another one given
    useImperativeHandle(ref, () => held.current, [drawn]);
    useEffect(() => {
        const control = held.current;
        if (!keys || !control)
            return;
        if (!registry)
            return devWarn('shortcut-alone', keys);
        return registry.register({ keys, control, handler: () => control.click() });
    }, [registry, keys, drawn]);
    return held;
}
