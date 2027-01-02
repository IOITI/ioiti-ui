import * as React from "react";
/**
 * ioiti-ui: where a step stands. `complete`, `current` and `upcoming` are what its place in the list says by itself; the
 * others are told: under way (`running`), to look at (`warning`), wrong (`failed`), done but no longer true
 * (`outdated`), left out (`skipped`).
 */
export type StepState = "complete" | "current" | "upcoming" | "running" | "warning" | "failed" | "outdated" | "skipped";
/** A step of a `Stepper`. */
export interface Step {
    /** What it is called. */
    title: string;
    /** What it is about, or where it stands, under its title. */
    description?: React.ReactNode;
    /** ioiti-ui: where it stands, for steps that do not simply follow one another; told by its place where it is not given. */
    state?: StepState;
    /** ioiti-ui: what is done about it (a button), at the end of its line, in sight whether it is open or not. `vertical` only. */
    action?: React.ReactNode;
    /** ioiti-ui: what it holds, unfolded under it while it is the `current` one. `vertical` only. */
    content?: React.ReactNode;
}
export interface StepperProps {
    /** The steps, in order. */
    steps: Step[];
    /** Zero-based index of the active step; ioiti-ui: `-1` for none. */
    current: number;
    /** Told of the step chosen: a step done, to go back to it. ioiti-ui: `-1` as the open one, which has `content`, is folded. */
    onStepChange?: (index: number) => void;
    /** Across the page (the default), or down it, for steps that say more. */
    orientation?: "horizontal" | "vertical";
    /** ioiti-ui: which steps can be chosen: those done (`complete`), or every one of them (`all`), in any order. Where steps have an `action` or a `content`, only those with a `content`. */
    navigable?: "complete" | "all";
    /** Classes of the list. */
    className?: string;
}
/**
 * A task in steps, the current one marked. ioiti-ui: or things to see to before an end, each told where it stands
 * (`state`), with its action, opening on what it holds.
 */
export declare function Stepper({ steps, current, onStepChange, orientation, navigable, className }: StepperProps): React.JSX.Element;
export interface StepPanelsProps {
    current: number;
    /** One child per step, in order. */
    children: React.ReactNode;
    className?: string;
}
export declare function StepPanels({ current, children, className, }: StepPanelsProps): React.JSX.Element;
