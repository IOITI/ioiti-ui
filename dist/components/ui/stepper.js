"use client";
import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import * as React from "react";
import { motion, useReducedMotionConfig } from "framer-motion";
// ioiti-ui: the icons of the states a step may be given.
import { ChevronDown, LoaderCircle, Minus, RotateCw, TriangleAlert, X } from "lucide-react";
import { motionTransitions } from "../../lib/motion-tokens.js";
import { CHEVRON } from "../../lib/recipes.js";
import { cn } from "../../lib/utils.js";
import { useWay } from "../../lib/way.js";
// ioiti-ui: its words in the provider's language (`status`).
import { CrossFade } from "../CrossFade.js";
import { Fold } from "../Fold.js";
import { useMessages } from "../locale-context.js";
import { Passage } from "../Passage.js";
// ioiti-ui: the design's motion (motion-tokens), not curves of its own: the ring follows as an indicator, the line fills in.
const spring = motionTransitions.springSnappy;
const fill = motionTransitions.easeSoft;
// ioiti-ui: what each state told draws in its circle, in the tone its icon and its words say too.
const TOLD = {
    running: { icon: LoaderCircle, look: "border-foreground/40 text-foreground accent:border-brand/50 accent:text-brand-text" },
    warning: { icon: TriangleAlert, look: "border-warning text-warning" },
    failed: { icon: X, look: "border-negative text-negative" },
    outdated: { icon: RotateCw, look: "border-dashed border-muted-foreground text-muted-foreground" },
    skipped: { icon: Minus, look: "border-border text-muted-foreground" },
};
function saidOf(state, words) {
    switch (state) {
        case "complete":
            return words.stepCompleted;
        case "running":
            return words.stepRunning;
        case "warning":
            return words.stepWarning;
        case "failed":
            return words.stepFailed;
        case "outdated":
            return words.stepOutdated;
        case "skipped":
            return words.stepSkipped;
        default:
            return null;
    }
}
/**
 * A task in steps, the current one marked. ioiti-ui: or things to see to before an end, each told where it stands
 * (`state`), with its action, opening on what it holds.
 */
export function Stepper({ steps, current, onStepChange, orientation = "horizontal", navigable = "complete", className }) {
    const uid = React.useId();
    const vertical = orientation === "vertical";
    const last = steps.length - 1;
    // ioiti-ui: where one of them says more than its name (an action, what it holds), each has a line to itself, drawn alike.
    const lines = vertical && steps.some((step) => step.action || holds(step));
    // ioiti-ui: the check drawn at once where motion is reduced (MotionConfig leaves a path's length as it is).
    const reduce = useReducedMotionConfig();
    const words = useMessages().status;
    // don't replay the check-draw for steps that are already done on first paint
    const ready = React.useRef(false);
    React.useEffect(() => {
        ready.current = true;
    }, []);
    return (_jsx("ol", { "aria-label": words.progress, className: cn(vertical ? "flex flex-col" : "flex w-full items-center", className), children: steps.map((step, i) => {
            const state = step.state ?? (i < current ? "complete" : i === current ? "current" : "upcoming");
            const clickable = !!onStepChange && (navigable === "all" || state === "complete");
            const told = state in TOLD ? TOLD[state] : null;
            const muted = state === "upcoming" || state === "skipped";
            const said = saidOf(state, words);
            // The space stands outside of the words hidden, or a screen reader would say them as one with the title.
            const spoken = said && (_jsxs(_Fragment, { children: [" ", _jsx("span", { className: "sr-only", children: said })] }));
            const indicator = (_jsxs("span", { className: cn("relative grid size-7 shrink-0 place-items-center rounded-full border text-xs font-medium tabular-nums transition-colors duration-300", 
                // ioiti-ui: steps done, the current one and the line between them in the accent, where the theme has one (accent:).
                state === "complete" &&
                    "border-primary bg-primary text-primary-foreground accent:border-brand accent:bg-brand accent:text-brand-foreground", state === "current" && "border-foreground text-foreground accent:border-brand accent:text-brand-text", state === "upcoming" && "border-border text-muted-foreground", told?.look), children: [state === "current" && (_jsx(motion.span, { layoutId: `${uid}-ring`, transition: spring, className: "absolute -inset-[5px] rounded-full border border-border-hover accent:border-brand/40" })), _jsx(CrossFade, { of: told ? state : state === "complete" ? "check" : "number", children: told ? (_jsx(told.icon, { "aria-hidden": true, className: cn("size-3.5", state === "running" && "motion-safe:animate-spin") })) : state === "complete" ? (_jsx("svg", { viewBox: "0 0 24 24", className: "size-3.5", fill: "none", stroke: "currentColor", strokeWidth: 3, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true, children: _jsx(motion.path, { d: "M5 12.5l4.5 4.5L19 7.5", initial: ready.current && !reduce ? { pathLength: 0 } : false, animate: { pathLength: 1 }, transition: { ...motionTransitions.easeSoft, delay: 0.08 } }) })) : (i + 1) })] }));
            const label = (_jsxs("span", { className: cn("flex min-w-0 flex-col text-left", !vertical && state !== "current" && "hidden sm:flex"), children: [_jsxs("span", { className: cn("truncate text-sm transition-colors duration-300", muted ? "text-muted-foreground" : "font-medium text-foreground"), children: [step.title, spoken] }), step.description && (_jsx("span", { className: "truncate text-xs text-muted-foreground", children: step.description }))] }));
            // ioiti-ui: a step's title opens what it holds, its action stands at the end of its line, whatever is open. One that
            // holds nothing is read: a press on it would show nothing.
            const row = lines ? (_jsx(StepLine, { step: step, muted: muted, spoken: spoken, indicator: indicator, open: i === current, onToggle: holds(step) && onStepChange && (clickable || i === current) ? () => onStepChange(i === current ? -1 : i) : undefined })) : clickable ? (_jsxs("button", { type: "button", onClick: () => onStepChange(i), className: cn(
                // ioiti-ui: the design's focus ring alone (design.css), not one of its own beside it.
                "flex cursor-pointer gap-3 rounded-lg text-left outline-none", vertical ? "items-start" : "items-center"), children: [indicator, label] })) : (_jsxs("div", { className: cn("flex gap-3", vertical ? "items-start" : "items-center"), children: [indicator, label] }));
            return (_jsxs("li", { "aria-current": (step.state ? i === current : state === "current") ? "step" : undefined, className: cn(vertical ? "relative pb-7 last:pb-0" : "flex items-center", !vertical && i < last && "flex-1"), children: [row, i < last && (_jsx("span", { "aria-hidden": true, className: cn("overflow-hidden bg-border", vertical ? "absolute bottom-1 left-[13.5px] top-[34px] w-px" : "relative mx-3 h-px flex-1"), children: _jsx(motion.span, { initial: false, animate: vertical ? { scaleY: state === "complete" ? 1 : 0 } : { scaleX: state === "complete" ? 1 : 0 }, transition: fill, className: cn("absolute inset-0 bg-primary accent:bg-brand", vertical ? "origin-top" : "origin-left") }) }))] }, i));
        }) }));
}
/** Whether a step has something to unfold. */
function holds(step) {
    return step.content != null && step.content !== false;
}
/** ioiti-ui: a step on a line of its own: its title, a button where it opens; its action; what it holds, under it. */
function StepLine({ step, muted, spoken, indicator, open, onToggle, }) {
    const id = React.useId();
    const title = (_jsxs(_Fragment, { children: [_jsxs("span", { className: "min-w-0", children: [step.title, spoken] }), onToggle && _jsx(ChevronDown, { "aria-hidden": true, className: cn("size-4 shrink-0 text-muted-foreground", CHEVRON, open && "rotate-180") })] }));
    const look = cn("flex min-h-7 max-w-full items-center gap-1.5 text-left text-sm transition-colors duration-300", muted ? "text-muted-foreground" : "font-medium text-foreground");
    return (_jsxs("div", { className: "flex items-start gap-3", children: [indicator, _jsxs("div", { className: "min-w-0 flex-1", children: [_jsxs("div", { className: "flex flex-wrap items-start justify-between gap-x-4 gap-y-2", children: [_jsxs("div", { className: "min-w-0 flex-1 basis-64", children: [onToggle ? (_jsx("button", { type: "button", "aria-expanded": open, "aria-controls": open ? id : undefined, onClick: onToggle, className: cn(look, "cursor-pointer rounded-lg outline-none hover:text-foreground"), children: title })) : (_jsx("span", { className: look, children: title })), step.description && _jsx("div", { className: "text-sm text-muted-foreground", children: step.description })] }), step.action && _jsx("div", { className: "flex shrink-0 flex-wrap items-center gap-2", children: step.action })] }), _jsx(Fold, { open: holds(step) && open, id: id, children: _jsx("div", { className: "pt-3", children: step.content }) })] })] }));
}
export function StepPanels({ current, children, className, }) {
    const panels = React.Children.toArray(children);
    // ioiti-ui: a step comes from its side as the one before leaves, where EasyUI's waited for it to be gone, and the box
    // glides to its height, as a tab's view (Passage).
    const way = useWay(current, [...panels.keys()]);
    return (_jsx(Passage, { of: current, way: way, className: className, children: panels[current] }));
}
