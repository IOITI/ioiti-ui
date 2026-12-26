import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useRef, useState } from 'react';
import { cn } from '../lib/utils.js';
import { useOpenedName, usePageName, useTabTitle } from '../shell/page-trail-context.js';
import { FADES_IN, GLIDES, SECTION, SECTION_SIZE } from '../lib/recipes.js';
import { useMessages } from './locale-context.js';
import { PanelBodyContext } from './panel-body-context.js';
import { SectionContext, under } from './section-context.js';
import { Skeleton } from './ui/skeleton.js';
/** A panel stands on the page as a Section does in a sheet: the same title, description and action. */
const HEADER = SECTION_SIZE.sheet;
/**
 * The card every section of a page sits in. Same surface as the EasyUI data table. Its title is a Section's in a sheet,
 * well above the text it heads; the frame sets it apart, a `bar` beside its title if asked for. Never wider than the
 * place it is given: in a grid's column or a row, what it holds (a line that does not wrap, a wide table)
 * is laid out in its width, cut short or scrolled in its own frame, rather than widening the column.
 */
export function Panel({ id, title, description, action, bar = false, className, bodyClassName, density = 'regular', children }) {
    const body = useRef(null);
    return (_jsxs("section", { id: id, className: cn(SECTION, 'min-w-0 text-foreground glass-edge', className), children: [(title || action) && (_jsxs("header", { className: "flex flex-wrap items-start justify-between gap-3 px-5 pt-5", children: [_jsxs("div", { className: cn('min-w-0', bar && title && HEADER.head), children: [title && _jsx("h2", { className: cn('text-balance break-words font-semibold', HEADER.title), children: title }), description && _jsx("p", { className: cn('text-pretty text-muted-foreground', HEADER.description), children: description })] }), action && _jsx("div", { className: cn('flex shrink-0 items-center gap-2', HEADER.action), children: action })] })), _jsx(SectionContext.Provider, { value: under(title ? 2 : 1, 'part'), children: _jsx(PanelBodyContext, { value: body, children: _jsx("div", { ref: body, className: cn('p-5', GLIDES, density === 'compact' && 'pt-2', bodyClassName), children: children }) }) })] }));
}
/**
 * A box nested in a panel: a figure's detail, a note, a group of fields set apart. A shade off the panel;
 * under glass, a faint tint of it (--glass-raised), not a solid surface over the glass.
 */
export function PanelInset({ className, children }) {
    return (_jsx("div", { className: cn('min-w-0 rounded-xl border border-border/60 bg-surface-raised/60 p-4 glass:border-[var(--glass-hairline)] glass:bg-[var(--glass-raised)]', className), children: children }));
}
/**
 * The title of a page and what it does. On a page deeper than the menu, its
 * name (its title, unless it is given one) also ends the trail of the top
 * bar, which every page has, and names the browser's tab. The name of a row
 * that opens its page grows into its title, where both say the same words.
 */
export function PageHeader({ title: givenTitle, name, description, actions, parents }) {
    const opened = useOpenedName();
    const words = useMessages().status;
    const title = givenTitle ?? opened;
    // Whether its skeleton was shown: the title then fades in over it, on the same line.
    const [waited, setWaited] = useState(title === undefined || title === null);
    if (!waited && (title === undefined || title === null))
        setWaited(true);
    usePageName(name ?? title, parents);
    useTabTitle(name ?? title);
    return (_jsxs("div", { className: "flex flex-wrap items-end justify-between gap-4", children: [_jsxs("div", { className: "min-w-0", children: [_jsx("h1", { className: "text-balance break-words text-2xl tracking-tight", children: title !== undefined && title !== null ? (waited ? _jsx("span", { className: FADES_IN, children: title }) : title) : (_jsxs("span", { className: "flex h-lh items-center", children: [_jsx("span", { className: "sr-only", children: words.loading }), _jsx(Skeleton, { className: "h-6 w-56 max-w-full rounded-lg" })] })) }), description && _jsx("p", { className: "mt-1 text-pretty text-sm text-muted-foreground", children: description })] }), actions && _jsx("div", { className: "flex flex-wrap items-center gap-2", children: actions })] }));
}
