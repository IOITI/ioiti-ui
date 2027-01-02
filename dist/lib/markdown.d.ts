/** A column's alignment, as a table's second line writes it (`:--`, `:-:`, `--:`); `null` where it says none. */
export type Align = 'left' | 'center' | 'right' | null;
/** GitHub's five callouts (`> [!WARNING]`). */
export type CalloutKind = 'note' | 'tip' | 'important' | 'warning' | 'caution';
export type Block = {
    type: 'heading';
    level: number;
    text: string;
    id: string;
} | {
    type: 'paragraph';
    text: string;
} | {
    type: 'list';
    ordered: boolean;
    start: number;
    items: Block[][];
} | {
    type: 'code';
    language: string;
    code: string;
} | {
    type: 'table';
    head: string[];
    align: Align[];
    rows: string[][];
} | {
    type: 'quote';
    blocks: Block[];
} | {
    type: 'callout';
    kind: CalloutKind;
    blocks: Block[];
} | {
    type: 'picture';
    src: string;
    alt: string;
    caption?: string;
} | {
    type: 'rule';
};
/** A part of a line; `text` is its words alone, what holds others has them as `parts`. */
export type Inline = {
    type: 'text' | 'code';
    text: string;
} | {
    type: 'strong' | 'emphasis';
    text: string;
    parts: Inline[];
} | {
    type: 'link';
    text: string;
    href: string;
    parts: Inline[];
};
/** A heading of a document, for the list of its parts: its words, and the id its link leads to (`#its-id`). */
export interface MarkdownHeading {
    /** What `#…` leads to: its words as GitHub makes an address of them. */
    id: string;
    /** Its words, without their marks. */
    label: string;
    /** 1 for `#`, 2 for `##`… */
    level: number;
}
/** A document's blocks. */
export declare function readMarkdown(markdown: string): Block[];
/**
 * The headings of a document, for the list of its parts (ScrollProgressNav, a search): their words, and the id of each where
 * `Markdown` is given `anchors`. Those in a list or a quote are left out.
 */
export declare function markdownHeadings(content: string): MarkdownHeading[];
/**
 * The words of a document without their marks, for what draws none: a search, a preview, the description of a page. A line
 * for each of its paragraphs, items and rows.
 */
export declare function markdownText(content: string): string;
/**
 * What GitHub's address of a heading is made of its words: in small letters, its spaces hyphens, all that is no letter,
 * number, hyphen or underscore left out.
 */
export declare function anchorOf(words: string): string;
/** A line in its parts. */
export declare function inline(text: string): Inline[];
/** A line's words, without their marks. */
export declare function plain(text: string): string;
