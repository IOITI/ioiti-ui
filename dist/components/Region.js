import { jsx as _jsx } from "react/jsx-runtime";
import { useLayoutEffect, useRef } from 'react';
import { RegionContext } from './region-context.js';
/**
 * A part of the page that comes as one: a page, a panel, a dialog, what a query gave. What is in it as it is first drawn came
 * with it, and moves with it if at all; what comes in it later has room made for it (`useRoomMade`). It draws nothing of its
 * own. Internal.
 */
export function Region({ children }) {
    const drawn = useRef(false);
    useLayoutEffect(() => {
        let here = true;
        // After what came with it, drawn in the same go. By a layout effect, which a part shown again (Suspense) runs again too.
        queueMicrotask(() => {
            if (here)
                drawn.current = true;
        });
        return () => {
            here = false;
            // React takes a part out from the top: what is in it is told before it goes.
            drawn.current = false;
        };
    }, []);
    return _jsx(RegionContext, { value: drawn, children: children });
}
