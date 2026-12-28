import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { ChevronRight } from 'lucide-react';
import { useLinkComponent } from '../components/link-context.js';
import { useMessages } from '../components/locale-context.js';
import { useInPhoneBar } from '../components/phone-bar-context.js';
import { Popover } from '../components/Popover.js';
import { isPlainClick } from '../lib/links.js';
import { PHONE_BAR_FOLDS, PRESSABLE, TONE_MARK, TONE_SOFT } from '../lib/recipes.js';
import { cn } from '../lib/utils.js';
import { byGravity, gravestTone, quietLead, STATE_TONE, standsOut, stateSentence } from './state-summary.js';
import { Count } from '../components/Count.js';
// The pill in the gravest tone, as StateChip draws a state: its faint ground, a step stronger under the pointer
// and while it is open. Quiet, it is the top bar's plain button.
const PILL = {
    danger: cn(TONE_SOFT.negative, 'hover:bg-negative/10 aria-expanded:bg-negative/10 dark:hover:bg-negative/20 dark:aria-expanded:bg-negative/20'),
    warning: cn(TONE_SOFT.warning, 'hover:bg-warning/10 aria-expanded:bg-warning/10 dark:hover:bg-warning/20 dark:aria-expanded:bg-warning/20'),
    success: cn(TONE_SOFT.positive, 'hover:bg-positive/10 aria-expanded:bg-positive/10 dark:hover:bg-positive/20 dark:aria-expanded:bg-positive/20'),
    // Quiet: its dot alone in its tone.
    info: 'text-muted-foreground hover:bg-surface-hover hover:text-foreground aria-expanded:bg-surface-hover',
    neutral: 'text-muted-foreground hover:bg-surface-hover hover:text-foreground aria-expanded:bg-surface-hover',
    ok: 'text-muted-foreground hover:bg-surface-hover hover:text-foreground aria-expanded:bg-surface-hover',
};
/**
 * The states the user must not miss, in one control of the top bar (AppShell's `topBarChips`): the gravest one's
 * words and icon in its tone, "+N" for the others (its icon and how many under 1280px), and a dot while all is well. It opens on every state, the
 * gravest first and the quiet ones after, each a link to where it is dealt with. Where several StateChips would
 * take the top bar's room: one is still a StateChip. In the bar of a phone (`phoneBar`), it opens in the bar, and gives
 * its room up while a page is read unless something stands out.
 */
export function StateSummary({ items, label: givenLabel, okLabel: givenOkLabel, footer, className }) {
    // Its words in the provider's language, those given over them.
    const words = useMessages().shell;
    const inBar = useInPhoneBar();
    const label = givenLabel ?? words.state;
    const okLabel = givenOkLabel ?? words.allGood;
    const tone = gravestTone(items);
    const ordered = byGravity(items);
    const out = ordered.filter((item) => standsOut(item.tone));
    const quiet = ordered.filter((item) => !standsOut(item.tone));
    const lead = out[0];
    // Where nothing stands out: the gravest quiet state that says something (info, then neutral), its words in the pill.
    const quietOne = quietLead(quiet);
    // What it is named holds the words it shows (WCAG 2.5.3, label in name): the gravest state's, then how many of each
    // tone where several stand out ("State: Payments down (1 to fix, 1 to watch)"). What it shows is for the eye: its count,
    // and under 1280px no words (a name given over them would hold none of them at one width or the other).
    const sentence = stateSentence(items, okLabel, words.stateCounts);
    const said = lead && out.length > 1 ? words.stateLead({ lead: lead.label, counts: sentence }) : sentence;
    const summary = (_jsx(Popover, { label: label, align: "end", className: cn('w-[22rem] max-w-[calc(100vw-2rem)] p-1.5', inBar && 'p-2'), trigger: _jsxs("button", { type: "button", className: cn(PRESSABLE, 'inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full px-2 text-xs font-medium transition-[background-color,color,scale] focus-ring xl:px-2.5 [&_svg]:size-3.5 [&_svg]:shrink-0', 
            // In a phone's bar, no words at any width, its ground a little larger and what a thumb presses larger still.
            inBar && 'relative h-9 min-w-9 justify-center text-sm before:absolute before:-inset-x-0.5 before:-inset-y-1 [&_svg]:size-4', PILL[tone], className), children: [_jsx("span", { className: "sr-only", children: words.stateButton({ label, state: said }) }), lead ? (_jsxs(_Fragment, { children: [lead.icon ?? _jsx(Dot, { tone: lead.tone }), _jsx("span", { "aria-hidden": true, className: "hidden max-w-48 truncate xl:inline", children: lead.label }), out.length > 1 && (_jsxs("span", { "aria-hidden": true, className: "tabular-nums", children: [_jsx("span", { className: "hidden xl:inline", children: _jsx(Count, { children: `+${out.length - 1}` }) }), _jsx("span", { className: "xl:hidden", children: _jsx(Count, { children: out.length }) })] }))] })) : (_jsxs(_Fragment, { children: [_jsx(Dot, { tone: tone, large: inBar }), !inBar && (_jsx("span", { "aria-hidden": true, className: "hidden sm:inline", children: quietOne?.label ?? okLabel }))] }))] }), children: (close) => (_jsxs("div", { className: "flex flex-col gap-1", children: [out.length > 0 && _jsx(StateRows, { items: out, close: close, roomy: inBar }), out.length > 0 && quiet.length > 0 && _jsx("div", { "aria-hidden": true, className: "mx-2 border-t border-border" }), quiet.length > 0 && _jsx(StateRows, { items: quiet, close: close, quiet: true, roomy: inBar }), items.length === 0 && _jsx("p", { className: cn('px-2 py-1.5 text-muted-foreground', inBar && 'px-3 py-2.5'), children: okLabel }), footer && (_jsx("div", { className: cn('mt-0.5 border-t border-border px-2 pt-2 pb-1 text-xs', inBar && 'px-3 py-3'), onClick: (event) => {
                        if (isPlainClick(event) && event.target.closest('a'))
                            close();
                    }, children: footer }))] })) }));
    return inBar ? _jsx("span", { className: lead ? 'shrink-0' : PHONE_BAR_FOLDS, children: summary }) : summary;
}
function Dot({ tone, large = false }) {
    return _jsx("span", { "aria-hidden": true, className: cn('size-1.5 shrink-0 rounded-full', large && 'size-2', TONE_MARK[STATE_TONE[tone]]) });
}
/** The states, a row each; *roomy* for a thumb. */
function StateRows({ items, close, quiet = false, roomy = false }) {
    const Link = useLinkComponent();
    return (_jsx("ul", { className: "flex flex-col", children: items.map((item) => {
            const body = (_jsxs(_Fragment, { children: [quiet ? (_jsx("span", { "aria-hidden": true, className: cn('grid size-5 shrink-0 place-items-center', roomy && 'size-8'), children: _jsx(Dot, { tone: item.tone, large: roomy }) })) : (_jsx("span", { "aria-hidden": true, className: cn('grid size-5 shrink-0 place-items-center rounded-full [&_svg]:size-3', roomy && 'size-8 [&_svg]:size-4', TONE_SOFT[STATE_TONE[item.tone]]), children: item.icon ?? _jsx(Dot, { tone: item.tone, large: roomy }) })), _jsxs("span", { className: "min-w-0 flex-1", children: [_jsx("span", { className: cn('block', quiet ? 'text-text-secondary' : 'font-medium text-foreground'), children: item.label }), item.detail && _jsx("span", { className: "mt-0.5 block text-xs text-muted-foreground", children: item.detail })] }), item.href && _jsx(ChevronRight, { "aria-hidden": true, className: cn('mt-0.5 size-3.5 shrink-0 text-muted-foreground', roomy && 'mt-0 size-4 self-center') })] }));
            const row = cn('flex items-start gap-2.5 rounded-lg px-2 py-1.5', roomy && 'min-h-13 items-center gap-3 rounded-xl px-3 py-2.5');
            return (_jsx("li", { children: item.href ? (_jsx(Link, { href: item.href, className: cn(row, 'transition-colors hover:bg-surface-hover'), 
                    // Followed here, the panel goes with the page left; opened in another tab, it stays.
                    onClick: (event) => isPlainClick(event) && close(), children: body })) : (_jsx("div", { className: row, children: body })) }, item.id));
        }) }));
}
