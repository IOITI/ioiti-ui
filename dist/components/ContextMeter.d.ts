import type { ReactNode } from 'react';
/** A part of what a context window holds. */
export interface ContextPart {
    /** What tells it apart from the others where two could share a label: its label otherwise. */
    key?: string;
    /** What it is ("System prompt", "Tools"). */
    label: string;
    /** What it takes of the window, in the window's unit (its tokens). */
    value: number;
}
/** The shares of a window from which a context meter warns. */
export interface ContextThresholds {
    /** From this share, the window is filling up (a warning): 0.75 by default. */
    warning?: number;
    /** From this share, it is nearly full (danger): 0.9 by default. */
    danger?: number;
}
/** The props of ContextMeter. */
export interface ContextMeterProps {
    /** What the window can hold, in its unit (tokens). */
    total: number;
    /** What it holds now, in the same unit: the parts' sum where it is not given; what the parts leave is a part of its own. */
    used?: number;
    /**
     * What it holds, part by part, in the order listed: the first four in the compare colours, those after them in grey.
     * Largest first reads best.
     */
    parts?: ContextPart[];
    /** The model whose window it is, beside its name. */
    model?: string;
    /** Its name: "Context window" by default, in the provider's language. */
    label?: string;
    /** The shares from which it warns: 0.75 and 0.9 by default. */
    thresholds?: ContextThresholds;
    /** What the page does about it, beside the headline (a button that compacts the conversation). */
    action?: ReactNode;
    /** How a figure is written: compact, in the locale, by default ("85.2k"). */
    formatValue?: (value: number) => string;
    /** The application's own words about the window, under its parts. */
    children?: ReactNode;
    /** The classes of its outermost element. */
    className?: string;
}
/** How full a model's context window is, and with what, part by part. */
export declare function ContextMeter({ total, used, parts, model, label, thresholds, action, formatValue, children, className, }: ContextMeterProps): import("react").JSX.Element;
