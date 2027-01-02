/** A picture of a document, as the application serves it. */
export interface MarkdownPicture {
    /** Its address. */
    src: string;
    /** The address of the same picture in dark, shown in its place under the dark theme. */
    dark?: string;
    /** Its width in pixels: with its height, its room is kept before it comes. */
    width?: number;
    /** Its height in pixels. */
    height?: number;
}
/** The props of `Markdown`. */
export interface MarkdownProps {
    /** The document, in Markdown. */
    content: string;
    /**
     * `regular`: a page to read. `compact`: the size of the text around it, for a note or a description in a panel.
     * @default 'regular'
     */
    density?: 'regular' | 'compact';
    /**
     * Each heading a place a link leads to (`#its-words`, the id GitHub gives it), and a link to itself. For the document a
     * page is about: one on a page.
     * @default false
     */
    anchors?: boolean;
    /** Where a link of the document leads, from its address as it is written: a file beside it, made a page of the application. */
    resolveLink?: (href: string) => string;
    /** A picture of the document, from its address as it is written. As it is written, without it. */
    resolvePicture?: (src: string) => MarkdownPicture;
    /** Over the document's own classes: the space around it, its width. */
    className?: string;
}
/**
 * A document written in Markdown, drawn in the design: a page of documentation, a description, release notes. It draws what
 * GitHub draws of the same file (headings, lists, code, tables, callouts, pictures), never HTML, and no link that could run
 * a script; a press on a picture opens it large. Its first headings are one level under the title of what holds it. An assistant's answer, which streams, is an
 * `AIResponse`.
 */
export declare function Markdown({ content, density, anchors, resolveLink, resolvePicture, className }: MarkdownProps): import("react").JSX.Element;
/** The props of `InlineMarkdown`. */
export interface InlineMarkdownProps {
    /** The line, in Markdown. */
    content: string;
    /** Where a link of the line leads, from its address as it is written. */
    resolveLink?: (href: string) => string;
}
/**
 * A line of Markdown in a sentence, a description or a cell: its code, its strong words and its links, with no block around
 * them. A document is a `Markdown`.
 */
export declare function InlineMarkdown({ content, resolveLink }: InlineMarkdownProps): import("react").JSX.Element;
