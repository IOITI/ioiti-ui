import { jsx as _jsx } from "react/jsx-runtime";
import { useEffect, useMemo, useRef, useState } from 'react';
import { ChartGroupContext, createReadStore } from '../lib/chart-group.js';
import { useControllableState } from '../lib/controllable.js';
import { createHeld } from '../lib/held-span.js';
import { createPlayed } from '../lib/played.js';
import { GROUP_ATTRIBUTE, readWithRows } from '../lib/row-moment.js';
/**
 * Charts read together: the moment pointed at in one is read in all of them, with its line, its dots and its figures; a
 * stretch of time chosen in one (`span`, `defaultSpan` or `onSpanChange` given) is chosen in all. For `LineChart`,
 * `FanChart` and `CandlestickChart` over the same axis. A chart that has nothing near that moment says nothing. The rows in
 * it that say when they are of (`moment` on a `TableRow` or a `LiveListItem`, `rowMoment` on a `DataTable`) are read with
 * them: pointing at one reads its moment in the charts, and a moment read in one lights its rows. A `Playback` in it plays
 * them all.
 */
export function ChartGroup({ span: givenSpan, defaultSpan, onSpanChange, children, ...box }) {
    const [store] = useState(createReadStore);
    const [played] = useState(createPlayed);
    const [held] = useState(createHeld);
    const element = useRef(null);
    const chooses = givenSpan !== undefined || defaultSpan !== undefined || onSpanChange !== undefined;
    const [span, setSpan] = useControllableState(givenSpan, defaultSpan ?? null, onSpanChange);
    const group = useMemo(() => ({ store, played, box: element, span: chooses ? span : undefined, setSpan, held }), [store, played, chooses, span, setSpan, held]);
    useEffect(() => (element.current ? readWithRows(element.current, store, played) : undefined), [store, played]);
    return (_jsx(ChartGroupContext, { value: group, children: _jsx("div", { ...box, [GROUP_ATTRIBUTE]: '', ref: element, children: children }) }));
}
