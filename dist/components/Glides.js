// A frame whose content becomes something else (a skeleton its rows, rows the words for none) and which glides from the one's
// height to the other's. Internal.
import { Component } from 'react';
import { glideSize, sizeOf } from '../lib/gliding-size.js';
/** Draws nothing. A class, as its frame's height is read at the last moment before what it holds is another thing. */
export class Glides extends Component {
    getSnapshotBeforeUpdate(before) {
        const box = this.props.box?.current;
        return box && before.of !== this.props.of ? sizeOf(box, 'height') : null;
    }
    componentDidUpdate(_before, _state, height) {
        const box = this.props.box?.current;
        if (box && height !== null)
            glideSize(box, 'height', height);
    }
    render() {
        return null;
    }
}
