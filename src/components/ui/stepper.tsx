"use client";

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
import type { BoundMessages } from "../locale-context.js";
import { Passage } from "../Passage.js";

// ioiti-ui: the design's motion (motion-tokens), not curves of its own: the ring follows as an indicator, the line fills in.
const spring = motionTransitions.springSnappy;
const fill = motionTransitions.easeSoft;

/**
 * ioiti-ui: where a step stands. `complete`, `current` and `upcoming` are what its place in the list says by itself; the
 * others are told: under way (`running`), to look at (`warning`), wrong (`failed`), done but no longer true
 * (`outdated`), left out (`skipped`).
 */
export type StepState = "complete" | "current" | "upcoming" | "running" | "warning" | "failed" | "outdated" | "skipped";

/** A step of a `Stepper`. */
export interface Step {
  /** What it is called. */
  title: string;
  /** What it is about, or where it stands, under its title. */
  description?: React.ReactNode;
  /** ioiti-ui: where it stands, for steps that do not simply follow one another; told by its place where it is not given. */
  state?: StepState;
  /** ioiti-ui: what is done about it (a button), at the end of its line, in sight whether it is open or not. `vertical` only. */
  action?: React.ReactNode;
  /** ioiti-ui: what it holds, unfolded under it while it is the `current` one. `vertical` only. */
  content?: React.ReactNode;
}

export interface StepperProps {
  /** The steps, in order. */
  steps: Step[];
  /** Zero-based index of the active step; ioiti-ui: `-1` for none. */
  current: number;
  /** Told of the step chosen: a step done, to go back to it. ioiti-ui: `-1` as the open one, which has `content`, is folded. */
  onStepChange?: (index: number) => void;
  /** Across the page (the default), or down it, for steps that say more. */
  orientation?: "horizontal" | "vertical";
  /** ioiti-ui: which steps can be chosen: those done (`complete`), or every one of them (`all`), in any order. Where steps have an `action` or a `content`, only those with a `content`. */
  navigable?: "complete" | "all";
  /** Classes of the list. */
  className?: string;
}

// ioiti-ui: what each state told draws in its circle, in the tone its icon and its words say too.
const TOLD = {
  running: { icon: LoaderCircle, look: "border-foreground/40 text-foreground accent:border-brand/50 accent:text-brand-text" },
  warning: { icon: TriangleAlert, look: "border-warning text-warning" },
  failed: { icon: X, look: "border-negative text-negative" },
  outdated: { icon: RotateCw, look: "border-dashed border-muted-foreground text-muted-foreground" },
  skipped: { icon: Minus, look: "border-border text-muted-foreground" },
} as const;

function saidOf(state: StepState, words: BoundMessages["status"]): string | null {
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
export function Stepper({ steps, current, onStepChange, orientation = "horizontal", navigable = "complete", className }: StepperProps) {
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

  return (
    <ol aria-label={words.progress} className={cn(vertical ? "flex flex-col" : "flex w-full items-center", className)}>
      {steps.map((step, i) => {
        const state = step.state ?? (i < current ? "complete" : i === current ? "current" : "upcoming");
        const clickable = !!onStepChange && (navigable === "all" || state === "complete");
        const told = state in TOLD ? TOLD[state as keyof typeof TOLD] : null;
        const muted = state === "upcoming" || state === "skipped";
        const said = saidOf(state, words);
        // The space stands outside of the words hidden, or a screen reader would say them as one with the title.
        const spoken = said && (
          <>
            {" "}
            <span className="sr-only">{said}</span>
          </>
        );

        const indicator = (
          <span
            className={cn(
              "relative grid size-7 shrink-0 place-items-center rounded-full border text-xs font-medium tabular-nums transition-colors duration-300",
              // ioiti-ui: steps done, the current one and the line between them in the accent, where the theme has one (accent:).
              state === "complete" &&
                "border-primary bg-primary text-primary-foreground accent:border-brand accent:bg-brand accent:text-brand-foreground",
              state === "current" && "border-foreground text-foreground accent:border-brand accent:text-brand-text",
              state === "upcoming" && "border-border text-muted-foreground",
              told?.look
            )}
          >
            {state === "current" && (
              <motion.span
                layoutId={`${uid}-ring`}
                transition={spring}
                className="absolute -inset-[5px] rounded-full border border-border-hover accent:border-brand/40"
              />
            )}
            {/* ioiti-ui: the number fades as its check is drawn. */}
            <CrossFade of={told ? state : state === "complete" ? "check" : "number"}>
            {told ? (
              <told.icon aria-hidden className={cn("size-3.5", state === "running" && "motion-safe:animate-spin")} />
            ) : state === "complete" ? (
              <svg
                viewBox="0 0 24 24"
                className="size-3.5"
                fill="none"
                stroke="currentColor"
                strokeWidth={3}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden
              >
                <motion.path
                  d="M5 12.5l4.5 4.5L19 7.5"
                  initial={ready.current && !reduce ? { pathLength: 0 } : false}
                  animate={{ pathLength: 1 }}
                  transition={{ ...motionTransitions.easeSoft, delay: 0.08 }}
                />
              </svg>
            ) : (
              i + 1
            )}
            </CrossFade>
          </span>
        );

        const label = (
          <span
            className={cn(
              "flex min-w-0 flex-col text-left",
              !vertical && state !== "current" && "hidden sm:flex"
            )}
          >
            <span
              className={cn(
                "truncate text-sm transition-colors duration-300",
                muted ? "text-muted-foreground" : "font-medium text-foreground"
              )}
            >
              {step.title}
              {spoken}
            </span>
            {step.description && (
              <span className="truncate text-xs text-muted-foreground">{step.description}</span>
            )}
          </span>
        );

        // ioiti-ui: a step's title opens what it holds, its action stands at the end of its line, whatever is open. One that
        // holds nothing is read: a press on it would show nothing.
        const row = lines ? (
          <StepLine
            step={step}
            muted={muted}
            spoken={spoken}
            indicator={indicator}
            open={i === current}
            onToggle={holds(step) && onStepChange && (clickable || i === current) ? () => onStepChange(i === current ? -1 : i) : undefined}
          />
        ) : clickable ? (
          <button
            type="button"
            onClick={() => onStepChange(i)}
            className={cn(
              // ioiti-ui: the design's focus ring alone (design.css), not one of its own beside it.
              "flex cursor-pointer gap-3 rounded-lg text-left outline-none",
              vertical ? "items-start" : "items-center"
            )}
          >
            {indicator}
            {label}
          </button>
        ) : (
          <div className={cn("flex gap-3", vertical ? "items-start" : "items-center")}>
            {indicator}
            {label}
          </div>
        );

        return (
          <li
            key={i}
            // ioiti-ui: of steps told where they stand, the one open is the one the reader is at.
            aria-current={(step.state ? i === current : state === "current") ? "step" : undefined}
            className={cn(
              vertical ? "relative pb-7 last:pb-0" : "flex items-center",
              !vertical && i < last && "flex-1"
            )}
          >
            {row}

            {i < last && (
              <span
                aria-hidden
                className={cn(
                  "overflow-hidden bg-border",
                  vertical ? "absolute bottom-1 left-[13.5px] top-[34px] w-px" : "relative mx-3 h-px flex-1"
                )}
              >
                <motion.span
                  initial={false}
                  animate={vertical ? { scaleY: state === "complete" ? 1 : 0 } : { scaleX: state === "complete" ? 1 : 0 }}
                  transition={fill}
                  className={cn(
                    "absolute inset-0 bg-primary accent:bg-brand",
                    vertical ? "origin-top" : "origin-left"
                  )}
                />
              </span>
            )}
          </li>
        );
      })}
    </ol>
  );
}

/** Whether a step has something to unfold. */
function holds(step: Step): boolean {
  return step.content != null && step.content !== false;
}

/** ioiti-ui: a step on a line of its own: its title, a button where it opens; its action; what it holds, under it. */
function StepLine({
  step,
  muted,
  spoken,
  indicator,
  open,
  onToggle,
}: {
  step: Step;
  muted: boolean;
  spoken: React.ReactNode;
  indicator: React.ReactNode;
  open: boolean;
  onToggle?: () => void;
}) {
  const id = React.useId();
  const title = (
    <>
      <span className="min-w-0">
        {step.title}
        {spoken}
      </span>
      {onToggle && <ChevronDown aria-hidden className={cn("size-4 shrink-0 text-muted-foreground", CHEVRON, open && "rotate-180")} />}
    </>
  );
  const look = cn(
    "flex min-h-7 max-w-full items-center gap-1.5 text-left text-sm transition-colors duration-300",
    muted ? "text-muted-foreground" : "font-medium text-foreground"
  );
  return (
    <div className="flex items-start gap-3">
      {indicator}
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
          <div className="min-w-0 flex-1 basis-64">
            {onToggle ? (
              <button
                type="button"
                aria-expanded={open}
                aria-controls={open ? id : undefined}
                onClick={onToggle}
                className={cn(look, "cursor-pointer rounded-lg outline-none hover:text-foreground")}
              >
                {title}
              </button>
            ) : (
              <span className={look}>{title}</span>
            )}
            {step.description && <div className="text-sm text-muted-foreground">{step.description}</div>}
          </div>
          {step.action && <div className="flex shrink-0 flex-wrap items-center gap-2">{step.action}</div>}
        </div>
        <Fold open={holds(step) && open} id={id}>
          <div className="pt-3">{step.content}</div>
        </Fold>
      </div>
    </div>
  );
}

/* ───────────── panels: slide in the direction you're travelling ───────────── */

export interface StepPanelsProps {
  current: number;
  /** One child per step, in order. */
  children: React.ReactNode;
  className?: string;
}

export function StepPanels({
  current,
  children,
  className,
}: StepPanelsProps) {
  const panels = React.Children.toArray(children);
  // ioiti-ui: a step comes from its side as the one before leaves, where EasyUI's waited for it to be gone, and the box
  // glides to its height, as a tab's view (Passage).
  const way = useWay(current, [...panels.keys()]);
  return (
    <Passage of={current} way={way} className={className}>
      {panels[current]}
    </Passage>
  );
}
