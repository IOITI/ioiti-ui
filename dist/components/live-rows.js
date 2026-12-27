import { jsx as _jsx } from "react/jsx-runtime";
// A list whose rows come and go by themselves, drawn so that the change is seen: a row that comes is marked, those that
// stay glide to their new place, one that leaves fades first. Shared by TableBody, DataTable and LiveList. And a ranking,
// whose rows change places alone (RankedRows: BarList's). Internal.
import { useReducedMotionConfig } from 'framer-motion';
import { cloneElement, Component, useContext, useLayoutEffect, useState } from 'react';
import { devWarn } from '../lib/dev.js';
import { closedUp, firstRows, glideFrom, LEAVING_MS, nextRows, placesIn } from '../lib/live-rows.js';
import { markOnceSeen } from '../lib/mark.js';
import { markLanded } from '../lib/land.js';
import { useForwardedRef } from '../lib/refs.js';
import { focusIn, keepFocus } from '../lib/room.js';
import { EarlierContext, FreshnessContext } from './freshness-context.js';
import { LiveRowContext } from './live-context.js';
/** What a list is made from, of what it is given. */
const givenOf = ({ children, view, server, asking, busy, among, earlier, at, removal, quiet }) => ({
    children,
    view,
    server,
    asking,
    busy,
    among,
    earlier,
    at,
    removal,
    quiet,
});
/** What it is given again for: the others say something of these alone. */
const CHANGES = ['children', 'view', 'asking', 'busy', 'earlier', 'at'];
class Rows extends Component {
    state = firstRows(givenOf(this.props));
    /** The rows that fade, by their key, each with what takes it away. */
    fading = new Map();
    static getDerivedStateFromProps(given, state) {
        // Its own change (rows gone): it was given nothing new.
        if (CHANGES.every((each) => given[each] === state[each]))
            return null;
        return nextRows(givenOf(given), state);
    }
    getSnapshotBeforeUpdate(_, before) {
        const { list, still, removal } = this.props;
        if (!list.current || this.state.rows === before.rows)
            return null;
        // A row the reader removes by its own button gives the focus to the next one's.
        return { places: !still && this.state.moved ? placesIn(list.current) : null, focus: removal ? focusIn(list.current) : null };
    }
    componentDidUpdate(_, before, stood) {
        if (stood?.places && this.props.list.current)
            glideFrom(this.props.list.current, stood.places);
        if (stood?.focus)
            keepFocus(stood.focus);
        if (this.state.rows === before.rows)
            return;
        this.takeAway();
        if (this.state.rows.some((row) => row.place.news && row.child.key === null))
            devWarn('live-rows-ids');
    }
    // Shown again after an <Activity> hid it, or taken away.
    componentDidMount() {
        this.takeAway();
    }
    componentWillUnmount() {
        for (const timer of this.fading.values())
            clearTimeout(timer);
        this.fading.clear();
    }
    /** Takes away the rows that have begun to fade, together, once they have. */
    takeAway() {
        const going = new Set(this.state.rows.filter((row) => row.place.leaving && !this.fading.has(row.key)).map((row) => row.key));
        if (going.size === 0)
            return;
        const timer = setTimeout(() => {
            for (const key of going)
                this.fading.delete(key);
            this.setState((state) => closedUp(state, going));
        }, LEAVING_MS);
        for (const key of going)
            this.fading.set(key, timer);
    }
    render() {
        return this.state.rows.map(({ key, child, place }) => (_jsx(LiveRowContext.Provider, { value: place, children: child }, key)));
    }
}
/** Rows that come and go by themselves, told of their answer by the QueryState around them, where there is one. */
function MovingRows(props) {
    const still = useReducedMotionConfig() ?? false;
    const earlier = useContext(EarlierContext);
    const at = useContext(FreshnessContext)?.at;
    return _jsx(Rows, { ...props, still: still, earlier: earlier, at: at });
}
/** The rows of a list, in the element that holds them. Where motion is reduced, none glides: the fades stay. */
export function LiveRows({ list, live, removal, children }) {
    if (!live && !removal)
        return children;
    return (_jsx(MovingRows, { ...(live ? (live === true ? {} : live) : { quiet: true }), ...(removal ? { removal } : {}), list: list, children: children }));
}
// A class for getSnapshotBeforeUpdate, as Rows.
class Ranked extends Component {
    getSnapshotBeforeUpdate({ order: before }) {
        const { list, order, still } = this.props;
        if (!list.current || still || order === before)
            return null;
        // Another list, where fewer than half of its rows were there: drawn at once.
        const came = order.filter((key) => !before.includes(key));
        const moved = order.length !== before.length || order.some((key, at) => key !== before[at]);
        return moved && came.length * 2 <= order.length ? placesIn(list.current) : null;
    }
    componentDidUpdate(_, __, places) {
        if (places && this.props.list.current)
            glideFrom(this.props.list.current, places);
    }
    render() {
        return this.props.children;
    }
}
/**
 * The rows of a ranking, in the element that holds them: as their order changes, each glides to its new place, and one that
 * comes fades in. None is news: what changed is the whole.
 */
export function RankedRows(props) {
    const still = useReducedMotionConfig() ?? false;
    return _jsx(Ranked, { ...props, still: still });
}
/**
 * A row, around its element: in a live list, marked where it came by itself, and out of reach while it fades. In any
 * other, the element alone.
 */
export function LiveRow({ marks = true, children }) {
    const place = useContext(LiveRowContext);
    if (!place)
        return children;
    return (_jsx(PlacedRow, { place: place, marks: marks, children: children }));
}
function PlacedRow({ place, marks, children }) {
    const [element, setElement] = useForwardedRef(children.props.ref);
    // Known as the row is first drawn: its list calls it news for that change alone, and its mark may wait longer.
    const [news] = useState(place.news && marks);
    useLayoutEffect(() => {
        if (news && element.current)
            return markOnceSeen(element.current, 'arrived');
    }, [news, element]);
    // Undone before it had faded, it is the same row still.
    const back = place.back && marks;
    useLayoutEffect(() => {
        if (back && element.current)
            return markLanded(element.current);
    }, [back, element]);
    // A ref callback, which React calls once the row is drawn, not while it draws it.
    // oxlint-disable-next-line react/refs
    return cloneElement(children, {
        ref: setElement,
        ...(place.leaving ? { inert: true, 'data-leaving': '' } : {}),
        // What it holds is in no live list: a table in one of its cells is as any other.
        children: _jsx(LiveRowContext.Provider, { value: null, children: children.props.children }),
    });
}
