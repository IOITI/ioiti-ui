import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { SECTION_RULE, SECTION_TITLE } from '../lib/recipes.js';
import { cn } from '../lib/utils.js';
import { SectionContext, under, useSectionPlace } from './section-context.js';
/**
 * A part of a sheet, a dialog or a panel, under its title: a step above the text in a sheet or a dialog, a panel's
 * title's size in a panel; a line between two parts. Its heading is one level under the title of what holds it (an h3
 * in a sheet, an h4 in a part of one). A page's sections are Panels.
 */
export function Section({ id, title, description, action, className, children }) {
    const { level, compact } = useSectionPlace();
    const Heading = `h${level}`;
    return (_jsxs("section", { id: id, "data-slot": "section", className: cn('min-w-0', SECTION_RULE, className), children: [_jsxs("header", { className: "flex flex-wrap items-start justify-between gap-x-3 gap-y-2", children: [_jsxs("div", { className: "min-w-0", children: [_jsx(Heading, { className: compact ? SECTION_TITLE.compact : SECTION_TITLE.regular, children: title }), description && (_jsx("p", { className: cn('mt-1 text-pretty text-muted-foreground', compact ? 'text-xs' : 'text-sm'), children: description }))] }), action && _jsx("div", { className: "flex shrink-0 items-center gap-2", children: action })] }), children !== undefined && children !== null && (_jsx("div", { className: "mt-3", children: _jsx(SectionContext.Provider, { value: under(level), children: children }) }))] }));
}
