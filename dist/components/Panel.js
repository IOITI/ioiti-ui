import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Maximize2, Minimize2 } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import { announce } from '../lib/announce.js';
import { useControllableState } from '../lib/controllable.js';
import { devWarn } from '../lib/dev.js';
import { useFocusScope } from '../lib/focus-scope.js';
import { describeKeys, keysInWords } from '../lib/keys.js';
import { useLaidOver } from '../lib/laid-over.js';
import { hints } from '../lib/passing.js';
import { FADES_IN, GLIDES, SECTION, SECTION_OVER, SECTION_SIZE } from '../lib/recipes.js';
import { RoomContext, useRoom } from '../lib/room-to-spare.js';
import { useScrollRegion } from '../lib/scroll-region.js';
import { cn } from '../lib/utils.js';
import { useOpenedName, usePageName, useTabTitle } from '../shell/page-trail-context.js';
import { IconButton } from './IconButton.js';
import { useMessages } from './locale-context.js';
import { PanelBodyContext } from './panel-body-context.js';
import { Region } from './Region.js';
import { SectionContext, under } from './section-context.js';
import { Skeleton } from './ui/skeleton.js';
/** What watches a panel's body, where it is in its place: nothing. */
const NOWHERE = { current: null };
/** A panel stands on the page as a Section does in a sheet: the same title, description and action. */
const HEADER = SECTION_SIZE.sheet;
/**
 * The card every section of a page sits in. Same surface as the EasyUI data table. Its title is a Section's in a sheet,
 * well above the text it heads; the frame sets it apart, a `bar` beside its title if asked for. Never wider than the
 * place it is given: in a grid's column or a row, what it holds (a line that does not wrap, a wide table)
 * is laid out in its width, cut short or scrolled in its own frame, rather than widening the column.
 */
export function Panel({ id, title, description, action, bar = false, className, bodyClassName, density = 'regular', expandable = false, expanded, defaultExpanded = false, onExpandedChange, children, }) {
    const body = useRef(null);
    const frame = useRef(null);
    const titleId = useId();
    const { layout: words, keys } = useMessages();
    const [asked, setExpanded] = useControllableState(expanded, defaultExpanded, onExpandedChange);
    const large = expandable && asked;
    const putBack = () => setExpanded(false);
    useLaidOver(frame, body, { on: large, className, press: putBack });
    const room = useRoom(body, large);
    // Large, it is a dialog: it keeps the focus, which stays on its own button where that opened it.
    useFocusScope(frame, { active: large, initialFocus: () => frame.current, onEscape: putBack });
    const stop = useScrollRegion(large ? body : NOWHERE, title ? { labelledBy: titleId } : { label: words.panel });
    const was = useRef(large);
    useEffect(() => {
        if (was.current !== large)
            announce(large ? words.enlarged(describeKeys('escape', undefined, keys)) : words.reduced);
        was.current = large;
    }, [large, words, keys]);
    useEffect(() => {
        if (large && !title)
            devWarn('dialog-unnamed');
    }, [large, title]);
    return (_jsxs("section", { ref: frame, id: id, ...(large && { role: 'dialog', 'aria-modal': true, 'aria-labelledby': title ? titleId : undefined, tabIndex: -1 }), className: cn(SECTION, 'min-w-0 text-foreground glass-edge', expandable && SECTION_OVER, large && 'flex flex-col focus:outline-none', className), children: [(title || action || expandable) && (_jsxs("header", { className: cn('flex items-start justify-between gap-3 px-5 pt-5', action && 'flex-wrap'), children: [_jsxs("div", { className: cn('min-w-0', bar && title && HEADER.head), children: [title && _jsx("h2", { id: expandable ? titleId : undefined, className: cn('text-balance break-words font-semibold', HEADER.title), children: title }), description && _jsx("p", { className: cn('text-pretty break-words text-muted-foreground', HEADER.description), children: description })] }), (action || expandable) && (_jsxs("div", { className: cn('flex shrink-0 items-center gap-2', HEADER.action), children: [action, expandable && (_jsx(IconButton, { id: `${titleId}-button`, label: large ? words.reduce : words.enlarge, "aria-labelledby": title ? `${titleId}-button ${titleId}` : undefined, hint: large ? words.reduceHint(keysInWords('escape', undefined, keys)) : words.enlarge, icon: large ? _jsx(Minimize2, {}) : _jsx(Maximize2, {}), onClick: () => {
                                    // Its hint goes first, in the words it has: the next ones are those of the way back.
                                    hints.leave();
                                    setExpanded(!large);
                                }, className: "-mr-1 size-7 [&>svg]:size-4" }))] }))] })), _jsx(SectionContext.Provider, { value: under(title ? 2 : 1, 'part'), children: _jsx(PanelBodyContext, { value: body, children: _jsx("div", { ref: body, ...(large && stop), className: cn('p-5', GLIDES, density === 'compact' && 'pt-2', large && 'min-h-0 flex-1 overflow-y-auto', bodyClassName), children: _jsx(Region, { children: expandable ? _jsx(RoomContext, { value: room, children: children }) : children }) }) }) })] }));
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
    return (_jsxs("div", { className: "flex flex-wrap items-end justify-between gap-4", children: [_jsxs("div", { className: "min-w-0", children: [_jsx("h1", { className: "text-balance break-words text-2xl tracking-tight", children: title !== undefined && title !== null ? (waited ? _jsx("span", { className: FADES_IN, children: title }) : title) : (_jsxs("span", { className: "flex h-lh items-center", children: [_jsx("span", { className: "sr-only", children: words.loading }), _jsx(Skeleton, { className: "h-6 w-56 max-w-full rounded-lg" })] })) }), description && _jsx("p", { className: "mt-1 text-pretty break-words text-sm text-muted-foreground", children: description })] }), actions && _jsx("div", { className: "flex flex-wrap items-center gap-2", children: actions })] }));
}
