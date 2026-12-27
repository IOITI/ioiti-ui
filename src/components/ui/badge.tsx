"use client";

import * as React from "react";
import { AnimatePresence, motion, type HTMLMotionProps } from "framer-motion";
import { X } from "lucide-react";
import { cn } from "../../lib/utils.js";
// ioiti-ui: its width, gliding to its new word's.
import { glideSize, sizeOf } from "../../lib/gliding-size.js";
import { motionTransitions } from "../../lib/motion-tokens.js";
import { TONE_LINE, TONE_MARK, TONE_SOFT, TONE_SOLID, TONE_TEXT, type Tone } from "../../lib/recipes.js";
// ioiti-ui: its tone, the package's word for a status (StatusTone, docs/conventions.md).
import type { StatusTone } from "../../lib/tones.js";
// ioiti-ui: its × button's name in the provider's language (`status`).
import { useMessages } from "../locale-context.js";
import { DrawnCheck } from "../DrawnCheck.js";
import { LeavesInPlace } from "../LeavesInPlace.js";

// ioiti-ui: what floats in takes the design's spring (EasyUI's was 520/36/0.6).
const spring = motionTransitions.springSnappy;

export type BadgeVariant = "soft" | "solid" | "outline";
/**
 * ioiti-ui: a StatusTone, the tones of a state (Alert's too): `neutral`, `info`, `success`, `warning`, `danger`. EasyUI's
 * had no `info`.
 */
export type BadgeTone = StatusTone;

// ioiti-ui: the design's tones (recipes.ts), the same as every other component's: danger is the negative red, not a
// palette's step, and each word keeps 4.5:1 on every surface. Info in its own, as Alert draws it.
const TONE: Record<BadgeTone, Tone> = { neutral: "neutral", info: "info", success: "positive", warning: "warning", danger: "negative" };

const styles: Record<BadgeVariant, Record<BadgeTone, string>> = {
  soft: {
    neutral: TONE_SOFT.neutral,
    info: TONE_SOFT.info,
    success: TONE_SOFT.positive,
    warning: TONE_SOFT.warning,
    danger: TONE_SOFT.negative,
  },
  solid: {
    // ioiti-ui: the emphasis, in the accent where the theme has one (accent:); the tones keep their colours.
    neutral: `${TONE_SOLID.neutral} accent:bg-brand accent:text-brand-foreground`,
    info: TONE_SOLID.info,
    success: TONE_SOLID.positive,
    warning: TONE_SOLID.warning,
    danger: TONE_SOLID.negative,
  },
  outline: {
    neutral: `${TONE_LINE.neutral} text-text-secondary`,
    info: `${TONE_LINE.info} ${TONE_TEXT.info}`,
    success: `${TONE_LINE.positive} ${TONE_TEXT.positive}`,
    warning: `${TONE_LINE.warning} ${TONE_TEXT.warning}`,
    danger: `${TONE_LINE.negative} ${TONE_TEXT.negative}`,
  },
};

const dots: Record<BadgeTone, string> = {
  neutral: TONE_MARK[TONE.neutral],
  info: TONE_MARK[TONE.info],
  success: TONE_MARK[TONE.success],
  warning: TONE_MARK[TONE.warning],
  danger: TONE_MARK[TONE.danger],
};

export type BadgeProps = Omit<HTMLMotionProps<"span">, "children"> & {
  variant?: BadgeVariant;
  tone?: BadgeTone;
  /** Leading status dot. */
  dot?: boolean;
  /** Soft ping on the dot, use for live status only. */
  pulse?: boolean;
  /**
   * ioiti-ui: what it says has ended well: a check in the dot's place, drawn as it comes true in front of the reader, simply
   * there otherwise.
   */
  done?: boolean;
  /** Shows an × button (chip). */
  onRemove?: () => void;
  /**
   * ioiti-ui: the × button's name for a screen reader: "Remove Lyon", each chip's its own ("Remove" otherwise, in the
   * provider's language).
   */
  removeLabel?: string;
  /** ioiti-ui: whether the × button is a stop of the keyboard (a field of chips removes them with Backspace). */
  removeFocusable?: boolean;
  children?: React.ReactNode;
};

// ioiti-ui: a colour that changes, its ground's, its ink's, its dot's, fades in the time its width takes (motion.css).
const FADES = "transition-[color,background-color,border-color] duration-300 ease-soft";

/**
 * ioiti-ui: the word of a badge, which rolls as it changes. How wide the badge is, is read just before React changes it, as
 * no hook can: it then glides to its new word's width, the word cut at its edge meanwhile. Not in a table, which the browser
 * lays out whole at each step: 200 rows of it lost a frame in four.
 */
class RollingWord extends React.Component<{ word: string | number; marked: boolean }> {
  private readonly box = React.createRef<HTMLSpanElement>();

  getSnapshotBeforeUpdate(before: { word: string | number; marked: boolean }): number | null {
    const badge = this.box.current?.parentElement;
    if (!badge || (before.word === this.props.word && before.marked === this.props.marked) || badge.closest("table")) return null;
    return sizeOf(badge, "width");
  }

  componentDidUpdate(_before: unknown, _state: unknown, width: number | null) {
    const badge = this.box.current?.parentElement;
    if (badge && width !== null) glideSize(badge, "width", width);
  }

  render() {
    const { word } = this.props;
    return (
      <span ref={this.box} className="relative inline-flex overflow-hidden py-px [[data-gliding]>&]:grow">
        <AnimatePresence initial={false}>
          <LeavesInPlace key={String(word)}>
            <motion.span
              initial={{ y: "70%", opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: "-70%", opacity: 0 }}
              transition={spring}
              className="inline-block tabular-nums"
            >
              {word}
            </motion.span>
          </LeavesInPlace>
        </AnimatePresence>
      </span>
    );
  }
}

export function Badge({
  variant = "soft",
  tone = "neutral",
  dot,
  pulse,
  done = false,
  onRemove,
  removeLabel: givenRemoveLabel,
  removeFocusable = true,
  className,
  children,
  ...props
}: BadgeProps) {
  // ioiti-ui: the provider's word unless one is given.
  const words = useMessages().status;
  const removeLabel = givenRemoveLabel ?? words.remove;
  // ioiti-ui: whether it came true, or was so when the badge was first drawn: its check is drawn, or there.
  const [end, setEnd] = React.useState({ done, seen: false });
  if (end.done !== done) setEnd({ done, seen: true });

  return (
    <motion.span
      style={props.style}
      className={cn(
        "font-sans relative inline-flex h-6 items-center gap-1.5 whitespace-nowrap rounded-full border border-transparent px-2.5 text-xs font-medium",
        FADES,
        styles[variant][tone],
        // ioiti-ui: outlined under an ink material (ink.css), its tone kept inside.
        "inked:border-(color:--ink-line)",
        onRemove && "pr-1.5",
        className
      )}
      {...props}
    >
      {(dot || done) && (
        <span className="relative flex size-1.5 shrink-0">
          {pulse && !done && (
            <span
              className={cn(
                "absolute inset-0 animate-ping rounded-full opacity-60 motion-reduce:animate-none",
                variant === "solid" ? "bg-current" : dots[tone]
              )}
            />
          )}
          {dot && (
            <span
              className={cn(
                "relative size-1.5 rounded-full transition-[background-color,opacity] duration-300 ease-soft",
                variant === "solid" ? "bg-current" : dots[tone],
                done && "opacity-0"
              )}
            />
          )}
          {/* ioiti-ui: centred on the dot's place, a hair wider than it: the word beside it does not move. */}
          {done && <DrawnCheck still={!end.seen} className="absolute -inset-0.75 size-3 stroke-3" />}
        </span>
      )}

      {/* strings & numbers roll when they change (counts, status labels) */}
      {typeof children === "string" || typeof children === "number" ? (
        <RollingWord word={children} marked={Boolean(dot || done)} />
      ) : (
        children
      )}

      {onRemove && (
        <button
          type="button"
          aria-label={removeLabel}
          tabIndex={removeFocusable ? undefined : -1}
          onClick={onRemove}
          // ioiti-ui: no ring of its own (the global one), and a target of 24 px around its 16.
          className="relative grid size-4 cursor-pointer place-items-center rounded-full opacity-60 transition after:absolute after:-inset-1 after:content-[''] hover:bg-current/10 hover:opacity-100"
        >
          <X className="size-3" />
        </button>
      )}
    </motion.span>
  );
}
