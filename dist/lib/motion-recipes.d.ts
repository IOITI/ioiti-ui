import type { TargetAndTransition, Transition } from 'framer-motion';
/** How a layer arrives and leaves: what a motion element takes (`<motion.div {...motionEntrances.floating('bottom')}>`). */
export interface MotionEntrance {
    /** Where it starts from: faint, and a hair from its size and its place, as the look shown moves. */
    initial: TargetAndTransition;
    /** Where it rests. */
    animate: TargetAndTransition;
    /** How it goes, quicker than it came. */
    exit: TargetAndTransition;
    /** What it arrives with. */
    transition: Transition;
}
/** The side of its trigger a layer is on, or the edge of the page a bar keeps to. */
type Side = 'top' | 'bottom' | 'left' | 'right';
/**
 * How each role arrives and leaves, on the motion's tokens (`motionTransitions`): up to about 400 ms to arrive without
 * overshoot, a few pixels, 150 ms to leave. In the look shown as they are called: flat, a layer comes from its trigger;
 * glass comes forward as a light goes along its edge; a sticker is put down, turning, and peeled off; print is stamped. A
 * tooltip, a fold and a scrim are the same in every look. Where motion is reduced, MotionConfig (IoitiProvider's) keeps
 * the fades alone.
 */
export declare const motionEntrances: {
    /** What opens beside its trigger, on this side of it: a popover, a menu, a list, the bell's panel. */
    floating: (side?: Side) => MotionEntrance;
    /** A tooltip, on this side of what it names: nearer, as it is small. */
    tooltip: (side?: Side) => MotionEntrance;
    /** A dialog, over its scrim: larger, it settles more slowly. */
    dialog: () => MotionEntrance;
    /** The palette: asked by a key, it is there at once, from above as what floats; as large as a dialog, made of paper it moves as one. */
    palette: () => MotionEntrance;
    /** A toast, a bar over the page (SaveBar, the selection's), a card docked in a corner: from the edge it leaves by. */
    bar: (edge?: "top" | "bottom") => MotionEntrance;
    /**
     * What unfolds in the page, what is around it making room: a row opened, a message under a field, by its height; a chip
     * that comes into a bar, by its width. On an element that cuts what it holds (`overflow-hidden`), without padding or
     * margin of its own.
     */
    fold: (side?: "height" | "width") => MotionEntrance;
    /** The scrim behind a dialog, a sheet, the drawer, the palette: a fade. */
    scrim: () => MotionEntrance;
};
export {};
