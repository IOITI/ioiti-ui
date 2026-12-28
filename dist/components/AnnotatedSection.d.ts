import type { ReactNode } from 'react';
/** The props of `AnnotatedSection`. */
export interface AnnotatedSectionProps {
    /** An anchor a link can lead to (`#notifications`). */
    id?: string;
    /** Its title: a heading one level under the title of what holds it. */
    title: ReactNode;
    /** Under its title: what is set or read beside it, and why. */
    description?: ReactNode;
    /** Under its description: a quiet link, a small outline button. */
    action?: ReactNode;
    /** The classes of its `<section>`. */
    className?: string;
    /** What it holds, beside its title. */
    children?: ReactNode;
}
/**
 * A part of a page, a panel or a sheet whose title and description stand beside what it holds: settings and what each
 * group of them does, the parts of a wide record. One under the other where there is no room for both (a phone, a narrow
 * sheet). Its heading, and the line between two parts, are a Section's: the two go together.
 */
export declare function AnnotatedSection({ id, title, description, action, className, children }: AnnotatedSectionProps): import("react").JSX.Element;
