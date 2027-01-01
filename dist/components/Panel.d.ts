import type { ReactNode } from 'react';
import type { Crumb } from '../shell/navigation.js';
/** The props of `Panel`. */
export interface PanelProps {
    /** An anchor a link can lead to (`#trades`). */
    id?: string;
    title?: ReactNode;
    description?: ReactNode;
    action?: ReactNode;
    /**
     * A bar beside its title and its description, as beside a Section's in a sheet: in ink, or in the accent's colour. For
     * the panel a page is about, or for every panel of it.
     * @default false
     */
    bar?: boolean;
    className?: string;
    bodyClassName?: string;
    /**
     * `compact`: its body starts close under the header, for a list or a table whose first row is the content.
     * @default 'regular'
     */
    density?: 'regular' | 'compact';
    /**
     * A button at the end of its header opens it large, over the page: the same panel, what is in it as it was (a chart's zoom,
     * how far a list is scrolled), its charts, its logs and its capped tables as tall as the window lets them be. The button,
     * Escape or a press beside it puts it back. For a panel of a page, with a `title` to be named by.
     * @default false
     */
    expandable?: boolean;
    /** Whether it is large, held by the page. */
    expanded?: boolean;
    /** Whether it is large at first, the panel holding it then. */
    defaultExpanded?: boolean;
    /** Told as it is made large, and as it is put back. */
    onExpandedChange?: (expanded: boolean) => void;
    children: ReactNode;
}
/**
 * The card every section of a page sits in. Same surface as the EasyUI data table. Its title is a Section's in a sheet,
 * well above the text it heads; the frame sets it apart, a `bar` beside its title if asked for. Never wider than the
 * place it is given: in a grid's column or a row, what it holds (a line that does not wrap, a wide table)
 * is laid out in its width, cut short or scrolled in its own frame, rather than widening the column.
 */
export declare function Panel({ id, title, description, action, bar, className, bodyClassName, density, expandable, expanded, defaultExpanded, onExpandedChange, children, }: PanelProps): import("react").JSX.Element;
/** The props of `PanelInset`. */
export interface PanelInsetProps {
    className?: string;
    children: ReactNode;
}
/**
 * A box nested in a panel: a figure's detail, a note, a group of fields set apart. A shade off the panel;
 * under glass, a faint tint of it (--glass-raised), not a solid surface over the glass.
 */
export declare function PanelInset({ className, children }: PanelInsetProps): import("react").JSX.Element;
/** The props of `PageHeader`. */
export interface PageHeaderProps {
    /**
     * Its heading. None while its record loads: the name of the row that led to it stands there meanwhile (a link whose
     * words are the name of its page: `TextLink variant="hover"`, or `data-page-name`), a skeleton where nothing said it.
     */
    title?: string;
    /**
     * What the trail of the top bar and the browser's tab call the page, where it is deeper than its heading
     * says: a tab of a record, or a record of a tab, under the record's own header ("Exceptions", then
     * "List 42", under "Acme (1024)"). Its title by default.
     */
    name?: string;
    description?: ReactNode;
    actions?: ReactNode;
    /**
     * For the trail of the top bar, on a page deeper than the menu: the pages
     * between its entry of the menu and itself (the order a line of it
     * belongs to). Its name is the page's own step.
     */
    parents?: Crumb[];
}
/**
 * The title of a page and what it does. On a page deeper than the menu, its
 * name (its title, unless it is given one) also ends the trail of the top
 * bar, which every page has, and names the browser's tab. The name of a row
 * that opens its page grows into its title, where both say the same words.
 */
export declare function PageHeader({ title: givenTitle, name, description, actions, parents }: PageHeaderProps): import("react").JSX.Element;
