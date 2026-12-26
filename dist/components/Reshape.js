import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
// What a button or a chip holds, once it holds something else: the box around it glides from how wide it was to how wide it
// now is, where it jumped. Internal.
import { Component, createRef } from 'react';
import { glideSize, sizeOf } from '../lib/gliding-size.js';
/**
 * Reads how wide the box it is in was just before it changes, as no hook can. Not in a table, which the browser lays out
 * whole at each step of a column's width. The box cuts what it holds meanwhile (`RESHAPES`).
 */
export class Reshape extends Component {
    mark = createRef();
    box() {
        return this.mark.current?.parentElement ?? null;
    }
    getSnapshotBeforeUpdate(before) {
        const box = this.box();
        return box && (this.props.of === undefined || before.of !== this.props.of) && !box.closest('table') ? sizeOf(box, 'width') : null;
    }
    componentDidUpdate(_before, _state, width) {
        const box = this.box();
        if (box && width !== null)
            glideSize(box, 'width', width);
    }
    render() {
        return (_jsxs(_Fragment, { children: [this.props.children, _jsx("span", { ref: this.mark, hidden: true })] }));
    }
}
