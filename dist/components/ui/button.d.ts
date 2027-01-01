import React from 'react';
import { type HTMLMotionProps } from 'framer-motion';
export type ButtonVariant = 'default' | 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'success' | 'link' | 'gradient';
export type ButtonSize = 'xs' | 'sm' | 'md' | 'lg' | 'icon';
export interface ButtonProps extends Omit<HTMLMotionProps<'button'>, 'children'> {
    /** Visual presentation style */
    variant?: ButtonVariant;
    /** Dimension scale */
    size?: ButtonSize;
    /**
     * ioiti-ui: an action under way, started by this button (a save, a send): its spinner and `loadingText` shown, and it
     * cannot be pressed again meanwhile (`loading` is for content not there yet).
     */
    pending?: boolean;
    /** Text or element displayed during loading */
    loadingText?: string;
    /**
     * ioiti-ui: the action is done (a mutation's `isSuccess`): as it becomes so, or as `pending` ends with it, a check is
     * drawn beside `doneText` for a moment, then the button is itself again. Not for one done before the button was drawn.
     * Given, true or false, the button is as wide as the widest of its words from the start: nothing beside it moves.
     */
    done?: boolean;
    /**
     * ioiti-ui: what it says once done ("Saved"), heard by a screen reader too. Without it the check stands before the
     * button's own words, and what was done is to be said elsewhere.
     */
    doneText?: string;
    /** Icon placed before the button children */
    leftIcon?: React.ReactNode;
    /** Icon placed after the button children */
    rightIcon?: React.ReactNode;
    /** Expand button to fill 100% of container width */
    fullWidth?: boolean;
    /**
     * ioiti-ui: a key that presses it, written as `useShortcut` takes them (`s`, `mod+enter`, `g o`): once however long it is
     * held, in the dialog that holds the button too, not while it is disabled or pending, nor while text is typed but with ⌘ or
     * Ctrl. A screen reader says it with its name, `ShortcutsDialog` lists it in its words, and Alt held shows it beside it.
     */
    shortcut?: string;
    /** Button content */
    children?: React.ReactNode;
}
/** ioiti-ui: the box of a button's icon, before or after its words (Button, ButtonLink). */
export declare function buttonIconClassName(size?: ButtonSize): string;
/**
 * ioiti-ui: the box of a button's words: cut short with an ellipsis where the button is held narrower than them
 * (a `max-w-*`), its icons kept whole; they pushed the icon after them out of the button.
 */
export declare const BUTTON_LABEL_CLASS = "min-w-0 truncate";
/**
 * ioiti-ui: the classes of a button of this variant and size, for a link that looks like one
 * (`components/ButtonLink.tsx`): what leads to another page is a link.
 */
export declare function buttonClassName({ variant, size, fullWidth, className, }: Pick<ButtonProps, 'variant' | 'size' | 'fullWidth'> & {
    className?: string;
}): string;
export declare const Button: React.ForwardRefExoticComponent<Omit<ButtonProps, "ref"> & React.RefAttributes<HTMLButtonElement>>;
