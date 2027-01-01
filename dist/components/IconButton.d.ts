import type { ComponentProps, ReactNode } from 'react';
/** The props of `IconButton`. */
export interface IconButtonProps extends Omit<ComponentProps<'button'>, 'children' | 'aria-label'> {
    /** What it does, in words: an icon alone says nothing to a screen reader. */
    label: string;
    /** An icon of lucide-react, as an element: `<Search />`. */
    icon: ReactNode;
    /**
     * Shown on hover, keyboard focus and a tap (a Hint, under it). On a disabled button, why it is disabled:
     * the hint is then carried by a wrapper the keyboard and the pointer still reach.
     */
    hint?: ReactNode;
    /**
     * A key that presses it, as a `Button`'s: `r`, `left`, `mod+enter`. Heard while it can be pressed, said with its name,
     * listed by `ShortcutsDialog`, shown at its corner while Alt is held.
     */
    shortcut?: string;
}
/** A button that is an icon alone, as the top bar's: square, quiet until hovered. */
export declare function IconButton({ label, icon, hint, shortcut, className, type, ref, ...props }: IconButtonProps): import("react").JSX.Element;
