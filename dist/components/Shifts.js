// Blocks of rows moved by a title above them that is another height (a sidebar's, a line each in its rail): each goes to its
// new place from where it was, as one: a motion for each row would be many to draw at each frame. Internal.
import { Component } from 'react';
import { isMotionReduced } from '../lib/motion.js';
import { timing } from '../lib/motion-timing.js';
import { motionTransitions } from '../lib/motion-tokens.js';
const GLIDE = timing(motionTransitions.easeSoft);
/** Draws nothing. A class, as the rows' places are read at the last moment before they change. */
export class Shifts extends Component {
    places() {
        const blocks = this.props.box.current?.querySelectorAll(this.props.blocks) ?? [];
        return new Map([...blocks].map((block) => [block, (block.querySelector(this.props.rows) ?? block).getBoundingClientRect().top]));
    }
    getSnapshotBeforeUpdate(before) {
        return before.of !== this.props.of && !isMotionReduced() ? this.places() : null;
    }
    componentDidUpdate(_before, _state, stood) {
        if (!stood)
            return;
        for (const [block, top] of this.places()) {
            const by = (stood.get(block) ?? top) - top;
            if (Math.abs(by) >= 1 && typeof block.animate === 'function')
                block.animate([{ translate: `0px ${by}px` }, { translate: '0px 0px' }], GLIDE);
        }
    }
    render() {
        return null;
    }
}
