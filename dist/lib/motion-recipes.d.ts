import type { TargetAndTransition, Transition } from 'framer-motion';
/** How a layer arrives and leaves: what a motion element takes (`<motion.div {...motionEntrances.floating('bottom')}>`). */
export interface MotionEntrance {
    /** Where it starts from: faint, a hair smaller, a few pixels toward what it comes from. */
    initial: TargetAndTransition;
    /** Where it rests. */
    animate: TargetAndTransition;
    /** How it goes, quicker than it came (`easeExit`). */
    exit: TargetAndTransition;
    /** What it arrives with. */
    transition: Transition;
}
/** The side of its trigger a layer is on, or the edge of the page a bar keeps to. */
type Side = 'top' | 'bottom' | 'left' | 'right';
/**
 * How each role arrives and leaves, on the motion's tokens (`motionTransitions`): about 200 to 400 ms to arrive without
 * overshoot, a few pixels, 150 ms to leave. Where motion is reduced, MotionConfig (IoitiProvider's) keeps the fades alone.
 */
export declare const motionEntrances: {
    /** What opens beside its trigger, on this side of it (a popover, a menu, a list, the bell's panel), and the palette. */
    floating: (side?: Side) => MotionEntrance;
    /** A tooltip, on this side of what it names: nearer, as it is small. */
    tooltip: (side?: Side) => MotionEntrance;
    /** A dialog, over its scrim: larger, it settles more slowly. */
    dialog: () => MotionEntrance;
    /** A toast, a bar over the page (SaveBar, the selection's), a card docked in a corner: from the edge it leaves by. */
    bar: (edge?: "top" | "bottom") => MotionEntrance;
    /** The scrim behind a dialog, a sheet, the drawer, the palette: a fade. */
    scrim: () => MotionEntrance;
};
export {};
