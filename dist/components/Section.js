import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { SECTION_ICON, SECTION_SIZE } from '../lib/recipes.js';
import { cn } from '../lib/utils.js';
import { Region } from './Region.js';
import { SectionContext, sizeWithin, under, useSectionPlace } from './section-context.js';
/**
 * A part of a sheet, a dialog or a panel, under its title: larger than the text, in a sheet or a dialog with a bar
 * beside it, or its icon; a step smaller than a panel's title in a panel; a line between two parts. Its heading is one
 * level under the title of what holds it (an h3 in a sheet, an h4 in a part of one). A page's sections are Panels.
 */
export function Section({ id, title, description, icon, action, className, children }) {
    const { level, size } = useSectionPlace();
    const recipe = SECTION_SIZE[size];
    const Heading = `h${level}`;
    const words = (_jsxs(_Fragment, { children: [_jsx(Heading, { className: cn('text-balance break-words font-semibold text-foreground', recipe.title, icon && recipe.icon.title), children: title }), description && (_jsx("p", { className: cn('text-pretty text-muted-foreground', recipe.description, icon && recipe.icon.description), children: description }))] }));
    return (_jsxs("section", { id: id, "data-slot": "section", className: cn('min-w-0', recipe.rule, className), children: [_jsxs("header", { className: "flex flex-wrap items-start justify-between gap-x-3 gap-y-2", children: [icon ? (_jsxs("div", { className: cn('flex min-w-0 gap-3', description ? 'items-start' : 'items-center'), children: [_jsx("span", { "aria-hidden": true, className: cn(SECTION_ICON, recipe.icon.tile, description && recipe.icon.beside), children: icon }), _jsx("div", { className: "min-w-0", children: words })] })) : (_jsx("div", { className: cn('min-w-0', recipe.head), children: words })), action && (_jsx("div", { className: cn('flex shrink-0 items-center gap-2', icon ? (description ? recipe.icon.action : recipe.icon.actionAlone) : recipe.action), children: action }))] }), children !== undefined && children !== null && (_jsx("div", { className: recipe.body, children: _jsx(SectionContext.Provider, { value: under(level, sizeWithin(size)), children: _jsx(Region, { children: children }) }) }))] }));
}
