import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { SECTION_BESIDE, SECTION_SIZE } from '../lib/recipes.js';
import { cn } from '../lib/utils.js';
import { SectionContext, sizeWithin, under, useSectionPlace } from './section-context.js';
/**
 * A part of a page, a panel or a sheet whose title and description stand beside what it holds: settings and what each
 * group of them does, the parts of a wide record. One under the other where there is no room for both (a phone, a narrow
 * sheet). Its heading, and the line between two parts, are a Section's: the two go together.
 */
export function AnnotatedSection({ id, title, description, action, className, children }) {
    const { level, size } = useSectionPlace();
    // Beside what it holds, its title needs no more than a step above the text; in a panel, the panel's title's size.
    const recipe = SECTION_SIZE[size === 'panel' ? 'panel' : 'part'];
    const Heading = `h${level}`;
    return (_jsxs("section", { id: id, "data-slot": "section", className: cn('min-w-0', SECTION_BESIDE.root, SECTION_SIZE[size].rule, className), children: [_jsxs("header", { className: SECTION_BESIDE.head, children: [_jsx(Heading, { className: cn('text-balance break-words font-semibold text-foreground', recipe.title), children: title }), description && _jsx("p", { className: cn('text-pretty text-muted-foreground', recipe.description), children: description }), action && _jsx("div", { className: "mt-2 flex flex-wrap items-center gap-2", children: action })] }), children !== undefined && children !== null && (_jsx("div", { className: cn(SECTION_BESIDE.body, size !== 'panel' && SECTION_BESIDE.line), children: _jsx(SectionContext.Provider, { value: under(level, sizeWithin(size)), children: children }) }))] }));
}
