import { jsx as _jsx } from "react/jsx-runtime";
import { useMemo, useRef, useState } from 'react';
import { ChartGroupContext, createReadStore } from '../lib/chart-group.js';
import { useControllableState } from '../lib/controllable.js';
/**
 * Charts read together: the moment pointed at in one is read in all of them, with its line, its dots and its figures; a
 * stretch of time chosen in one (`span`, `defaultSpan` or `onSpanChange` given) is chosen in all. For `LineChart`,
 * `FanChart` and `CandlestickChart` over the same axis. A chart that has nothing near that moment says nothing.
 */
export function ChartGroup({ span: givenSpan, defaultSpan, onSpanChange, children, ...box }) {
    const [store] = useState(createReadStore);
    const element = useRef(null);
    const chooses = givenSpan !== undefined || defaultSpan !== undefined || onSpanChange !== undefined;
    const [span, setSpan] = useControllableState(givenSpan, defaultSpan ?? null, onSpanChange);
    const group = useMemo(() => ({ store, box: element, span: chooses ? span : undefined, setSpan }), [store, chooses, span, setSpan]);
    return (_jsx(ChartGroupContext, { value: group, children: _jsx("div", { ...box, ref: element, children: children }) }));
}
