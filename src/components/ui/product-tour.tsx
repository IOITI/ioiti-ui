"use client";

import { type ReactNode, type RefObject, useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useReducedMotionConfig,
  useTransform,
  type MotionValue,
} from "framer-motion";

// ioiti-ui: held by its caller or by itself, as every layer (useControllableState).
import { useControllableState } from "../../lib/controllable.js";
// ioiti-ui: the focus kept as every layer over the page keeps it (useFocusScope): its own trap is gone.
import { currentFocusScope, useFocusScope } from "../../lib/focus-scope.js";
import { motionEntrances } from "../../lib/motion-recipes.js";
import { motionTransitions } from "../../lib/motion-tokens.js";
import { DIALOG, SCRIM_FILL } from "../../lib/recipes.js";
import { cn } from "../../lib/utils.js";
// ioiti-ui: its words in the provider's language, its steps counted in its locale.
import { LeavesInPlace } from "../LeavesInPlace.js";
import { useMessages } from "../locale-context.js";
import { Button } from "./button.js";

/* -------------------------------------------------------------------------- */
/*  Product Tour / Spotlight Walkthrough                                       */
/*  Deps: react 19, react-dom, framer-motion, tailwindcss.                     */
/*                                                                             */
/*  <ProductTour open={open} steps={steps} onClose={(reason) => setOpen(false)} /> */
/*  A step's `target` is a CSS selector or a getter: () => ref.current         */
/*  Omit `target` for a centered welcome / goodbye step.                       */
/* -------------------------------------------------------------------------- */

export type TourPlacement = "auto" | "top" | "bottom" | "left" | "right";
// ioiti-ui: a ref, too.
export type TourTarget = string | (() => HTMLElement | null) | RefObject<HTMLElement | null>;

export type TourStep = {
  target?: TourTarget;
  title: string;
  body: ReactNode;
  placement?: TourPlacement;
  /** Space between the element and the cutout edge (default 8) */
  padding?: number;
  /** Cutout corner radius. Defaults to the element's own radius + padding */
  radius?: number;
  /** Set false to never auto-scroll to this target */
  scroll?: boolean;
};

export type TourCloseReason = "done" | "skip" | "dismiss";

export interface ProductTourProps {
  steps: TourStep[];
  /** ioiti-ui: open, held by the page (told of each change by `onOpenChange`, of its end by `onClose`). */
  open?: boolean;
  /** ioiti-ui: open at first, the tour holding it then (it ends itself); closed by default. */
  defaultOpen?: boolean;
  /** ioiti-ui: told of every change, whoever holds it, with why it ended (`details.reason`), as `onClose` is. */
  onOpenChange?: (open: boolean, details?: { reason: TourCloseReason }) => void;
  /** Told when it ends, and why: its last step done, skipped, or dismissed (Escape, a click beside it). */
  onClose?: (reason: TourCloseReason) => void;
  onStepChange?: (index: number) => void;
  startAt?: number;
  closeOnOverlayClick?: boolean;
}

type Rect = { x: number; y: number; w: number; h: number; r: number };

const CARD_W = 340;
const SHEET_W = 440; // docked bottom-sheet max width on small screens
const SMALL = 640; // below this width the card docks to the bottom
const cardWidth = (vw: number) => (vw < SMALL ? Math.min(SHEET_W, vw - 24) : CARD_W);
// ioiti-ui: the design's motion: the cutout glides as a sheet does (springSheet), the card moves as what
// floats (springSnappy), what fades fades with easeFast and easeExit.
const SPOT = motionTransitions.springSheet;
const CARD = motionTransitions.springSnappy;

const clamp = (v: number, min: number, max: number) => Math.min(Math.max(v, min), max);
const frame = () => new Promise<void>((r) => requestAnimationFrame(() => r()));

/* ------------------------------ DOM helpers -------------------------------- */

function resolve(t?: TourTarget): HTMLElement | null {
  if (!t) return null;
  if (typeof t === "string") return document.querySelector<HTMLElement>(t);
  // ioiti-ui: a ref is read as a getter is.
  return typeof t === "function" ? t() : t.current;
}

function rectOf(el: HTMLElement, s: TourStep): Rect {
  const b = el.getBoundingClientRect();
  const p = s.padding ?? 8;
  const w = b.width + p * 2;
  const h = b.height + p * 2;
  const cs = getComputedStyle(el).borderTopLeftRadius;
  let br = parseFloat(cs) || 0;
  if (cs.includes("%")) br = (br / 100) * Math.min(b.width, b.height);
  const r = s.radius ?? Math.min(Math.max(br + p, 8), Math.min(w, h) / 2);
  return { x: b.left - p, y: b.top - p, w, h, r };
}

// Find the element (it may mount late), scroll it into view, wait for scrolling to settle
async function prepare(s: TourStep, instant: boolean, bottomInset = 0) {
  if (!s.target) return null;
  let el = resolve(s.target);
  for (let i = 0; !el && i < 36; i++) {
    await frame();
    el = resolve(s.target);
  }
  if (!el) return null;

  const b = el.getBoundingClientRect();
  const M = 24;
  const visible =
    b.top >= M && b.bottom <= window.innerHeight - M - bottomInset && b.left >= 0 && b.right <= window.innerWidth;
  if (s.scroll !== false && !visible) {
    // scroll-margin makes "center" land the element in the area ABOVE the docked card
    const prevMargin = el.style.scrollMarginBottom;
    if (bottomInset) el.style.scrollMarginBottom = `${bottomInset}px`;
    // ioiti-ui: where the browser scrolls an element into view (not jsdom).
    el.scrollIntoView?.({ block: "center", inline: "nearest", behavior: instant ? "auto" : "smooth" });
    let last = el.getBoundingClientRect().top;
    let still = 0;
    const t0 = performance.now();
    while (still < 6 && performance.now() - t0 < 1000) {
      await frame();
      const top = el.getBoundingClientRect().top;
      still = Math.abs(top - last) < 0.5 ? still + 1 : 0;
      last = top;
    }
    el.style.scrollMarginBottom = prevMargin;
  }
  return el;
}

// Pick the side with room (preferred first), then clamp inside the viewport
function place(r: Rect | null, cw: number, ch: number, vw: number, vh: number, pref: TourPlacement = "auto", dock?: number) {
  const M = 16;
  const G = 14;
  if (!r) return { x: (vw - cw) / 2, y: (vh - ch) / 2 };
  if (dock !== undefined) return { x: (vw - cw) / 2, y: Math.max(12, vh - ch - dock) }; // small screens: bottom sheet

  const room = {
    bottom: vh - (r.y + r.h) - M - ch - G,
    top: r.y - M - ch - G,
    right: vw - (r.x + r.w) - M - cw - G,
    left: r.x - M - cw - G,
  };
  const all = ["bottom", "top", "right", "left"] as const;
  const order = pref === "auto" ? all : [pref, ...all.filter((s) => s !== pref)];
  const side = order.find((s) => room[s] >= 0) ?? all.reduce((a, b) => (room[a] > room[b] ? a : b));

  let x = r.x + r.w / 2 - cw / 2;
  let y = r.y + r.h / 2 - ch / 2;
  if (side === "bottom") y = r.y + r.h + G;
  if (side === "top") y = r.y - G - ch;
  if (side === "right") x = r.x + r.w + G;
  if (side === "left") x = r.x - G - cw;

  return { x: clamp(x, M, Math.max(M, vw - cw - M)), y: clamp(y, M, Math.max(M, vh - ch - M)) };
}

/* -------------------------------- Component -------------------------------- */

// ioiti-ui: a step's words come a few pixels from the side the tour goes, without a blur; only fading
// where motion is reduced (custom is 0 then).
const slide = {
  enter: (d: number) => ({ opacity: 0, x: d * 8 }),
  center: { opacity: 1, x: 0 },
  exit: (d: number) => ({ opacity: 0, x: d * -8, transition: motionTransitions.easeExit }),
};

export function ProductTour({
  steps,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  onClose: onEnded,
  onStepChange,
  startAt = 0,
  closeOnOverlayClick = false,
}: ProductTourProps) {
  const uid = useId().replace(/:/g, "");
  // ioiti-ui: reduced as the system asks or IoitiProvider's reducedMotion says: the cutout's size and place,
  // animated by hand, are not reduced by MotionConfig.
  const reduce = useReducedMotionConfig();
  const words = useMessages().tour;
  // ioiti-ui: open, held by the page or by the tour (useControllableState); its end tells `onOpenChange` and `onClose`.
  const [open, setOpen] = useControllableState<boolean, [details?: { reason: TourCloseReason }]>(
    openProp,
    defaultOpen,
    onOpenChange
  );
  const onClose = (reason: TourCloseReason) => {
    setOpen(false, { reason });
    onEnded?.(reason);
  };

  const [mounted, setMounted] = useState(false);
  const [index, setIndex] = useState(startAt);
  const [ready, setReady] = useState(false);
  const [prevOpen, setPrevOpen] = useState(open);
  if (open !== prevOpen) {
    setPrevOpen(open);
    if (open) setIndex(clamp(startAt, 0, steps.length - 1));
    else setReady(false);
  }

  // Spotlight cutout + card, all driven imperatively through motion values
  const sx = useMotionValue(0);
  const sy = useMotionValue(0);
  const sw = useMotionValue(0);
  const sh = useMotionValue(0);
  const sr = useMotionValue(0);
  const cx = useMotionValue(0);
  const cy = useMotionValue(0);
  const regionH = useMotionValue(0);

  // SVG <rect> strictly forbids negative width, height, and rx
  const safeW = useTransform(sw, (v) => Math.max(0, v));
  const safeH = useTransform(sh, (v) => Math.max(0, v));
  const safeR = useTransform(sr, (v) => Math.max(0, v));

  const rectRef = useRef<Rect | null>(null);
  const elRef = useRef<HTMLElement | null>(null);
  const cardHRef = useRef(0);
  const firstRef = useRef(true);
  const preparingRef = useRef(false);
  const movingRef = useRef(false);
  const dirRef = useRef(1);
  const moveTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const roRef = useRef<ResizeObserver | null>(null);

  const cardRef = useRef<HTMLDivElement>(null);
  const regionRef = useRef<HTMLDivElement>(null);
  const contentEl = useRef<HTMLDivElement | null>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const safeRef = useRef<HTMLDivElement>(null);

  const step = steps[index];
  const stepRef = useRef(step);
  stepRef.current = step;

  const move = (mv: MotionValue<number>, to: number, mode: "spring" | "instant", spring: typeof SPOT = SPOT) => {
    if (mode === "instant" || reduce) {
      mv.stop();
      mv.set(to);
    } else animate(mv, to, spring);
  };

  const layoutCut = (mode: "spring" | "instant", intro = false) => {
    const r = rectRef.current;
    const c = r ?? { x: window.innerWidth / 2, y: window.innerHeight / 2, w: 0, h: 0, r: 0 };
    if (intro && !reduce && r) {
      // hole starts wide and closes in on the target
      sx.set(c.x - 48);
      sy.set(c.y - 48);
      sw.set(Math.max(0, c.w + 96));
      sh.set(Math.max(0, c.h + 96));
      sr.set(Math.max(0, c.r + 16));
    }
    move(sx, c.x, mode);
    move(sy, c.y, mode);
    move(sw, Math.max(0, c.w), mode);
    move(sh, Math.max(0, c.h), mode);
    move(sr, Math.max(0, c.r), mode);
  };

  const layoutCard = (mode: "spring" | "instant") => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const cw = cardWidth(vw);
    const safe = parseFloat(getComputedStyle(safeRef.current ?? document.body).paddingBottom) || 0;
    const dock = vw < SMALL ? 12 + safe : undefined;
    const p = place(rectRef.current, cw, cardHRef.current, vw, vh, stepRef.current.placement, dock);
    move(cx, p.x, mode, CARD);
    move(cy, p.y, mode, CARD);
  };

  const go = (i: number) => {
    if (i < 0) return;
    if (i >= steps.length) return onClose("done");
    dirRef.current = i > index ? 1 : -1;
    setIndex(i);
    onStepChange?.(i);
  };

  useEffect(() => setMounted(true), []);

  // 1) Step change: find target → scroll → measure → spring the cutout over
  useEffect(() => {
    if (!open || !mounted) return;
    let cancelled = false;
    preparingRef.current = true;
    (async () => {
      const s = steps[index];
      const compact = window.innerWidth < SMALL;
      if (compact) await frame(); // let the new card content report its height first
      if (cancelled) return;
      const safe = parseFloat(getComputedStyle(safeRef.current ?? document.body).paddingBottom) || 0;
      const inset = compact ? Math.max(cardHRef.current, 200) + 12 + safe + 12 : 0;
      const el = await prepare(s, !!reduce, inset);
      if (cancelled) return;
      elRef.current = el;
      rectRef.current = el ? rectOf(el, s) : null;
      roRef.current?.disconnect();
      if (el) roRef.current?.observe(el);
      preparingRef.current = false;

      movingRef.current = true; // while "moving", scroll/resize retarget the spring instead of snapping
      clearTimeout(moveTimer.current);
      moveTimer.current = setTimeout(() => (movingRef.current = false), 700);

      const intro = firstRef.current;
      firstRef.current = false;
      layoutCut("spring", intro);
      layoutCard(intro ? "instant" : "spring");
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, index, mounted]);

  // 2) Measure the card content so the card can animate its height and be placed correctly
  useEffect(() => {
    if (!open || !mounted) return;
    const el = contentEl.current;
    if (!el) return;
    const report = () => {
      const card = cardRef.current;
      const region = regionRef.current;
      if (!card || !region) return;
      const vh = window.innerHeight;
      const cap = window.innerWidth < SMALL ? vh * 0.4 : vh - 160; // long copy scrolls inside the card
      const contentH = Math.min(el.offsetHeight, Math.max(96, cap));
      const chrome = card.offsetHeight - region.offsetHeight; // header + footer
      const first = cardHRef.current === 0;
      cardHRef.current = contentH + chrome;
      move(regionH, contentH, first ? "instant" : "spring", CARD);
      if (!preparingRef.current) layoutCard(first ? "instant" : "spring");
      setReady(true);
    };
    report();
    // ioiti-ui: measured once where there is no ResizeObserver (jsdom).
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(report);
    ro.observe(el);
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, index, mounted]);

  // 3) Keep the cutout glued to the target on scroll / resize
  useEffect(() => {
    if (!open || !mounted) return;
    let raf = 0;
    const update = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        if (preparingRef.current) return;
        const s = stepRef.current;
        const el = elRef.current?.isConnected ? elRef.current : resolve(s.target);
        if (el) {
          elRef.current = el;
          rectRef.current = rectOf(el, s);
        }
        const mode = movingRef.current ? "spring" : "instant";
        layoutCut(mode);
        layoutCard(mode);
      });
    };
    roRef.current = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(update);
    if (elRef.current) roRef.current?.observe(elRef.current);
    window.addEventListener("scroll", update, { capture: true, passive: true });
    window.addEventListener("resize", update);
    window.visualViewport?.addEventListener("resize", update); // mobile toolbars / zoom
    return () => {
      cancelAnimationFrame(raf);
      window.visualViewport?.removeEventListener("resize", update);
      roRef.current?.disconnect();
      window.removeEventListener("scroll", update, true);
      window.removeEventListener("resize", update);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, mounted]);

  // Lock user scrolling (programmatic scrollIntoView still works) + reset on close
  useEffect(() => {
    if (!open) {
      firstRef.current = true;
      cardHRef.current = 0;
      rectRef.current = null;
      elRef.current = null;
      return;
    }
    const stop = (e: Event) => {
      if (cardRef.current?.contains(e.target as Node)) return; // card copy may scroll
      e.preventDefault();
    };
    window.addEventListener("wheel", stop, { passive: false });
    window.addEventListener("touchmove", stop, { passive: false });
    return () => {
      window.removeEventListener("wheel", stop);
      window.removeEventListener("touchmove", stop);
    };
  }, [open]);

  // Keyboard: ← → navigate (ioiti-ui: while the tour keeps the focus, not a dialog opened over it), Esc closes
  // (ioiti-ui: its scope's, below).
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || !cardRef.current || currentFocusScope() !== cardRef.current) return;
      if (e.key === "ArrowRight") {
        e.preventDefault();
        go(index + 1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        go(index - 1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, index]);

  // Focus: into the card when ready, back to where it was on close (ioiti-ui: as every layer over the page keeps it,
  // useFocusScope, in place of its own trap: on Next once the card is placed; kept in the card by Tab, from wherever it
  // is, the latest layer opened keeping it; given back to what had it, unless it went elsewhere meanwhile. Escape ends
  // the tour (`dismiss`). The page is not made inert, which would take the toasts with it, or the tour itself.)
  useFocusScope(cardRef, {
    active: open && ready,
    initialFocus: () => nextRef.current,
    onEscape: (e) => {
      e.preventDefault();
      onClose("dismiss");
    },
  });

  if (!mounted) return null;
  const isLast = index === steps.length - 1;
  // ioiti-ui: as every dialog (motion-recipes.ts), but that it comes to its place from nowhere else: its place is the
  // step's (cx, cy).
  const arriving = motionEntrances.dialog();
  const { x: _x, y: _y, ...away } = arriving.initial;
  const { x: _atX, y: _atY, ...atRest } = arriving.animate;
  const titleId = `${uid}-title`;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          key="tour"
          // ioiti-ui: among the layers over the page (z-50, the hints above it), kept above it while a page
          // changes (over-page, motion.css).
          className="fixed inset-0 z-50 over-page"
          // ioiti-ui: the scrims' motion (motion-recipes.ts).
          {...motionEntrances.scrim()}
        >
          {/* Dim layer with a springy cutout (blocks interaction with the page) */}
          <svg
            className="absolute inset-0 h-full w-full"
            aria-hidden
            onClick={closeOnOverlayClick ? () => onClose("dismiss") : undefined}
          >
            <defs>
              <mask id={`${uid}-mask`} maskUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%">
                <rect width="100%" height="100%" fill="white" />
                <motion.rect x={sx} y={sy} width={safeW} height={safeH} rx={safeR} fill="black" />
              </mask>
            </defs>
            {/* ioiti-ui: the design's scrim (SCRIM's, as a fill), lighter under the glass material. */}
            <rect width="100%" height="100%" className={SCRIM_FILL} mask={`url(#${uid}-mask)`} />
            <motion.rect
              x={sx}
              y={sy}
              width={safeW}
              height={safeH}
              rx={safeR}
              fill="none"
              stroke="white"
              strokeOpacity={0.35}
              strokeWidth={1.5}
            />
          </svg>

          {/* Reads env(safe-area-inset-bottom) so the docked card clears the home indicator */}
          <div ref={safeRef} aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0" style={{ paddingBottom: "env(safe-area-inset-bottom)" }} />

          {/* Tooltip card rides along */}
          <motion.div
            ref={cardRef}
            role="dialog"
            aria-modal="true"
            // ioiti-ui: named by its step's title.
            aria-labelledby={titleId}
            // ioiti-ui: the surface, the text and the glass of a dialog.
            className={cn(DIALOG, "absolute left-0 top-0 w-[calc(100vw-24px)] max-w-[440px] overflow-hidden sm:w-[340px] sm:max-w-none")}
            style={{ x: cx, y: cy }}
            initial={away}
            animate={ready ? atRest : away}
            transition={arriving.transition}
          >
            <div className="flex items-center justify-between px-4 pt-3 text-xs tabular-nums text-muted-foreground">
              <span>{words.position({ step: index + 1, count: steps.length })}</span>
              {/* ioiti-ui: the package's buttons, the global focus ring. */}
              <Button variant="ghost" size="xs" className="-my-1 -mr-2" onClick={() => onClose("skip")}>
                {words.skip}
              </Button>
            </div>

            <motion.div ref={regionRef} className="relative overflow-y-auto overflow-x-hidden overscroll-contain" style={{ height: regionH }} aria-live="polite">
              {/* ioiti-ui: the step left is out of the way by LeavesInPlace, not popLayout. */}
              <AnimatePresence initial={false} custom={reduce ? 0 : dirRef.current}>
                <LeavesInPlace key={index}>
                <motion.div
                  ref={(el) => {
                    if (el) contentEl.current = el;
                  }}
                  custom={reduce ? 0 : dirRef.current}
                  variants={slide}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={motionTransitions.easeFast}
                  className="px-4 pb-1 pt-2"
                >
                  <h2 id={titleId} className="text-base font-semibold tracking-tight text-foreground text-balance">
                    {step.title}
                  </h2>
                  <div className="mt-1 text-sm leading-relaxed text-muted-foreground text-pretty">{step.body}</div>
                </motion.div>
                </LeavesInPlace>
              </AnimatePresence>
            </motion.div>

            <div className="flex items-center justify-between px-4 pb-3 pt-2">
              <div className="flex items-center">
                {steps.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    aria-label={words.goToStep(i + 1)}
                    aria-current={i === index}
                    onClick={() => go(i)}
                    className="group cursor-pointer rounded-full px-[3px] py-2 [-webkit-tap-highlight-color:transparent] max-sm:px-1 max-sm:py-3"
                  >
                    {/* ioiti-ui: the current step in the text's colour, the accent's under an accent. */}
                    <span
                      className={`block h-1.5 rounded-full transition-[width,background-color] duration-200 ease-fast ${
                        i === index ? "w-4 bg-foreground accent:bg-brand" : "w-1.5 bg-foreground/20"
                      }`}
                    />
                  </button>
                ))}
              </div>
              <div className="flex gap-1.5">
                {index > 0 && (
                  <Button variant="ghost" size="sm" onClick={() => go(index - 1)}>
                    {words.back}
                  </Button>
                )}
                <Button ref={nextRef} size="sm" onClick={() => go(index + 1)}>
                  {isLast ? words.done : words.next}
                </Button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
