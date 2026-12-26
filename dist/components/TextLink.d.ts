import type { ComponentProps } from 'react';
declare const LOOK: {
    /** In running text: underlined, and in the accent where the theme has one. */
    inline: string;
    /**
     * In a list or a table, where every name is a link: underlined under the pointer, in the accent then. Its words are the
     * name of its page (`data-page-name`): they stand in its title while its record loads.
     */
    hover: string;
    /** A panel's own way further ("View all"): small and quiet until hovered. */
    quiet: string;
};
/** The props of `TextLink`. */
export interface TextLinkProps extends Omit<ComponentProps<'a'>, 'href'> {
    /** Where it leads. */
    href: string;
    /**
     * Its page is loaded from the server: a plain `<a>`, not the application's link, as `ButtonLink`'s. For an
     * address the server answers and the router does not know (a sign-out, a file); followed as written.
     */
    reloadDocument?: boolean;
    variant?: keyof typeof LOOK;
}
/**
 * A link made of words, drawn by the application's link (LinkProvider), or by a plain `<a>` for a page the
 * server answers (`reloadDocument`): opened in another tab with ⌘ or Ctrl.
 */
export declare function TextLink({ href, reloadDocument, variant, className, ...props }: TextLinkProps): import("react").JSX.Element;
export {};
