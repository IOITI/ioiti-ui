import { jsx as _jsx } from "react/jsx-runtime";
// A list whose items come and go at the reader's hand, or as work goes on: the chips of a field, files, the steps of an
// agent. Internal: a component of the package draws its items in it rather than moving them by itself. A list that polls,
// whose news are marked, is live-rows.tsx's.
import { Component } from 'react';
import { useForwardedRef } from '../lib/refs.js';
import { makeRoom, standing } from '../lib/room.js';
import { MAKES_ROOM, RegionContext } from './region-context.js';
/**
 * The items of a list that is another component's element: the chips in a field. A class for getSnapshotBeforeUpdate alone,
 * as LiveRows': where the items stand is read at the last moment they do.
 */
export class RoomItems extends Component {
    getSnapshotBeforeUpdate(before) {
        const { list, children, still } = this.props;
        return children !== before.children && !still && !before.still && list.current ? standing(list.current) : null;
    }
    componentDidUpdate(_before, _state, stood) {
        if (stood && this.props.list.current)
            makeRoom(this.props.list.current, stood);
    }
    render() {
        return _jsx(RegionContext, { value: MAKES_ROOM, children: this.props.children });
    }
}
/**
 * A list that makes room: an item that comes fades in as the others give it its place, one that goes fades where it was as
 * they close up, and the list glides to its new height. The list is as it is now from the first moment.
 */
export function Room({ as: List = 'div', className, ref, still, children, ...rest }) {
    const [list, setList] = useForwardedRef(ref);
    return (_jsx(List, { ...rest, ref: setList, className: className, children: _jsx(RoomItems, { list: list, still: still, children: children }) }));
}
