import { jsx as _jsx } from "react/jsx-runtime";
import { useWay } from '../lib/way.js';
import { Passage } from './Passage.js';
const NONE = [];
/**
 * A box of which one view is shown at a time, chosen by something of the page's own: a `SegmentedControl`, a form's step,
 * a day. The next one comes from its side as the one before fades, and the box glides to its height; it is in use from the
 * first moment. Under `Tabs`, a `TabPanel` does as much and is the panel of its tab.
 */
export function Views({ value, order = NONE, children, ...box }) {
    const way = useWay(value, order);
    return (_jsx(Passage, { ...box, of: value, way: way, children: children }));
}
