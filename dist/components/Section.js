import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { SECTION_SIZE } from '../lib/recipes.js';
import { cn } from '../lib/utils.js';
import { SectionContext, under, useSectionPlace } from './section-context.js';
/**
 * A part of a sheet, a dialog or a panel, under its title: larger than the text in a sheet or a dialog, with a bar
 * beside it; a panel's title's size in a panel; a line between two parts. Its heading is one level under the title of
 * what holds it (an h3 in a sheet, an h4 in a part of one). A page's sections are Panels.
 */
export function Section({ id, title, description, action, className, children }) {
    const { level, size } = useSectionPlace();
    const recipe = SECTION_SIZE[size];
    const Heading = `h${level}`;
    return (_jsxs("section", { id: id, "data-slot": "section", className: cn('min-w-0', recipe.rule, className), children: [_jsxs("header", { className: "flex flex-wrap items-start justify-between gap-x-3 gap-y-2", children: [_jsxs("div", { className: cn('min-w-0', recipe.head), children: [_jsx(Heading, { className: cn('text-balance break-words font-semibold text-foreground', recipe.title), children: title }), description && _jsx("p", { className: cn('text-pretty text-muted-foreground', recipe.description), children: description })] }), action && _jsx("div", { className: cn('flex shrink-0 items-center gap-2', recipe.action), children: action })] }), children !== undefined && children !== null && (_jsx("div", { className: recipe.body, children: _jsx(SectionContext.Provider, { value: under(level, size === 'sheet' || size === 'dialog' ? 'part' : 'panel'), children: children }) }))] }));
}
