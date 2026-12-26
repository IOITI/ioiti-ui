import * as React from "react";
import { type HTMLMotionProps } from "framer-motion";
import type { StatusTone } from "../../lib/tones.js";
export type BadgeVariant = "soft" | "solid" | "outline";
/**
 * ioiti-ui: a StatusTone, the tones of a state (Alert's too): `neutral`, `info`, `success`, `warning`, `danger`. EasyUI's
 * had no `info`.
 */
export type BadgeTone = StatusTone;
export type BadgeProps = Omit<HTMLMotionProps<"span">, "children"> & {
    variant?: BadgeVariant;
    tone?: BadgeTone;
    /** Leading status dot. */
    dot?: boolean;
    /** Soft ping on the dot, use for live status only. */
    pulse?: boolean;
    /**
     * ioiti-ui: what it says has ended well: a check in the dot's place, drawn as it comes true in front of the reader, simply
     * there otherwise.
     */
    done?: boolean;
    /** Shows an × button (chip). */
    onRemove?: () => void;
    /**
     * ioiti-ui: the × button's name for a screen reader: "Remove Lyon", each chip's its own ("Remove" otherwise, in the
     * provider's language).
     */
    removeLabel?: string;
    /** ioiti-ui: whether the × button is a stop of the keyboard (a field of chips removes them with Backspace). */
    removeFocusable?: boolean;
    children?: React.ReactNode;
};
export declare function Badge({ variant, tone, dot, pulse, done, onRemove, removeLabel: givenRemoveLabel, removeFocusable, className, children, ...props }: BadgeProps): React.JSX.Element;
