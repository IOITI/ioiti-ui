import type { ReactNode } from 'react';
/** The props of `Section`. */
export interface SectionProps {
    /** An anchor a link can lead to (`#changes`). */
    id?: string;
    /** Its title: a heading one level under the title of what holds it. */
    title: ReactNode;
    /** A line under its title: what it holds, where it comes from. */
    description?: ReactNode;
    /** What it is about, as an icon of lucide-react (`<ShieldCheck />`), beside its title: every part of a place, or none. */
    icon?: ReactNode;
    /** At the end of its title's line: a quiet link, a small outline button. */
    action?: ReactNode;
    /** The classes of its `<section>`. */
    className?: string;
    /** What it holds. */
    children?: ReactNode;
}
/**
 * A part of a sheet, a dialog or a panel, under its title: larger than the text, in a sheet or a dialog with a bar
 * beside it, or its icon; a step smaller than a panel's title in a panel; a line between two parts. Its heading is one
 * level under the title of what holds it (an h3 in a sheet, an h4 in a part of one). A page's sections are Panels.
 */
export declare function Section({ id, title, description, icon, action, className, children }: SectionProps): import("react").JSX.Element;
