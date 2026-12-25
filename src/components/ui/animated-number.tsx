'use client';

import React, { useEffect, useState } from 'react';
import { motion, useReducedMotionConfig } from 'framer-motion';
import type { Transition } from 'framer-motion';
import { timing } from '../../lib/motion-timing.js';
import { motionTransitions } from '../../lib/motion-tokens.js';
import { cn } from '../../lib/utils.js';
// ioiti-ui: the interface's locale, which the number is written in.
import { useLocale } from '../locale-context.js';

// ioiti-ui: rewritten inside (1.10.0), its props kept. EasyUI rolled a column of ten digits for each one, from the left: a
// figure that gained a digit was drawn anew, and 19 rolled backwards to 20.

export interface AnimatedNumberProps {
  /** Numeric value to animate to */
  value: number;
  /** Number of decimal places (default: 0) */
  decimals?: number;
  /** Prepend text or currency symbol (e.g. "$", "+") */
  prefix?: string;
  /** Append text (e.g. "%", " users", "ms") */
  suffix?: string;
  /** ioiti-ui: the value as written (the application's formats: sign, currency and %), in place of the formatting below: the
   * digits that changed move, the rest stays. */
  text?: string;
  /** Spring physics stiffness. ioiti-ui: given, the digits move on a spring in place of the design's curve, what of it is
   * not given being `springGentle`'s. */
  stiffness?: number;
  /** Spring physics damping. ioiti-ui: as `stiffness`. */
  damping?: number;
  /** Mass of spring. ioiti-ui: as `stiffness`. */
  mass?: number;
  /** Format as locale string (e.g. "1,250") */
  useGrouping?: boolean;
  /** Compact notation (ioiti-ui: as the interface's locale writes it, e.g. 1.2m, 45k in British English) */
  compact?: boolean;
  /** Custom class name */
  className?: string;
}

// ioiti-ui: each character, digit or not, in a box of one line's height, so that they all share one baseline with the
// text around them: the box is clipped by clip-path, which leaves the baseline where it is (EasyUI's overflow
// hidden moved it to the bottom of the box, and its digits stood higher than a sign or a % beside them).
const BOX = 'relative inline-flex h-[1.15em] whitespace-pre leading-[1.15em] [clip-path:inset(0)]';

/** ioiti-ui: how long a figure rests once it has changed: a change that comes before is shown at once. */
const { duration: SETTLED_MS } = timing(motionTransitions.easeSoft);

/** ioiti-ui: a change a figure makes: what it was, whether it rose (1) or fell (-1), and which of its changes this is. */
interface Change {
  from: string;
  way: number;
  turn: number;
}

/** ioiti-ui: a figure as it is written, and the change it is making. */
interface Figure {
  value: number;
  written: string;
  change: Change | null;
  /** Nothing has changed for as long as a change takes. */
  settled: boolean;
  /** How many changes it has made. */
  turns: number;
}

/**
 * ioiti-ui: the change a figure makes as it is written otherwise. None where one is not over: a figure that changes faster
 * than it moves would run behind its value. None either where its value did not (another currency, another language).
 */
function useFigure(value: number, written: string): { change: Change | null; onOver: () => void } {
  const [figure, setFigure] = useState<Figure>({ value, written, change: null, settled: true, turns: 0 });
  if (written !== figure.written) {
    const way = Math.sign(value - figure.value);
    const moves = figure.settled && (way === 1 || way === -1);
    const turns = figure.turns + 1;
    setFigure({ value, written, change: moves ? { from: figure.written, way, turn: turns } : null, settled: false, turns });
  } else if (!Object.is(value, figure.value)) {
    // Less than it writes: nothing to see, and the change under way goes on.
    setFigure({ ...figure, value });
  }
  useEffect(() => {
    if (figure.settled) return;
    const timer = setTimeout(() => setFigure((now) => ({ ...now, settled: true })), SETTLED_MS);
    return () => clearTimeout(timer);
  }, [figure.settled, figure.written]);
  return {
    change: figure.change,
    onOver: () => setFigure((now) => (now.change === figure.change ? { ...now, change: null } : now)),
  };
}

/** ioiti-ui: a figure in its parts: what stands before its first digit (a sign, a currency) and after its last, apart. */
function partsOf(written: string): { head: string; digits: string[]; tail: string } {
  const [, head, digits, tail] = /^(\D*)(.*\d)?(.*)$/s.exec(written) ?? [];
  return { head: head ?? '', digits: [...(digits ?? '')], tail: tail ?? '' };
}

/**
 * ioiti-ui: the place of a digit, or of what stands between two. Where it changed, the one that comes pushes the one that
 * goes: from below as the figure rises, from above as it falls. A place the figure gains opens, one it loses closes.
 */
function Place({ now, was, way, transition, onOver }: { now?: string; was?: string; way: number; transition: Transition; onOver: () => void }) {
  if (now === was) return <span className={BOX}>{now}</span>;
  const from = `${way * 100}%`;
  const to = `${way * -100}%`;
  return (
    <motion.span
      className={BOX}
      initial={was === undefined ? { width: 0 } : now === undefined ? { width: 'auto' } : false}
      animate={{ width: now === undefined ? 0 : 'auto' }}
      transition={transition}
    >
      {now !== undefined && (
        <motion.span className="block" initial={{ y: from }} animate={{ y: '0%' }} transition={transition} onAnimationComplete={onOver}>
          {now}
        </motion.span>
      )}
      {was !== undefined && (
        <motion.span
          className={now === undefined ? 'block' : 'absolute left-0 top-0'}
          initial={{ y: '0%' }}
          animate={{ y: to }}
          transition={transition}
          onAnimationComplete={onOver}
        >
          {was}
        </motion.span>
      )}
    </motion.span>
  );
}

export const AnimatedNumber: React.FC<AnimatedNumberProps> = ({
  value,
  decimals = 0,
  prefix = '',
  suffix = '',
  text,
  stiffness,
  damping,
  mass,
  useGrouping = true,
  compact = false,
  className,
}) => {
  const reduce = useReducedMotionConfig();
  // ioiti-ui: written in the interface's locale (IoitiProvider's), in Latin digits whatever it writes: only they move.
  const { locale } = useLocale();
  const formatNumber = (val: number): string => {
    if (compact) {
      const formatter = new Intl.NumberFormat(locale, {
        notation: 'compact',
        maximumFractionDigits: decimals,
        minimumFractionDigits: decimals,
        numberingSystem: 'latn',
      });
      return formatter.format(val);
    }

    // ioiti-ui: the locale's separators (Intl's), where EasyUI wrote a comma every three digits and a point. Rounded by
    // toFixed as before, which Intl would not do alike (it rounds 29.65 up); a true minus, as the package's formats
    // write it, where the locale puts its sign.
    return new Intl.NumberFormat(locale, {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
      useGrouping,
      numberingSystem: 'latn',
    })
      .formatToParts(Number(val.toFixed(decimals)))
      .map((part) => (part.type === 'minusSign' ? '−' : part.value))
      .join('');
  };

  const formattedStr = text ?? formatNumber(value);
  const label = text ?? `${prefix}${formattedStr}${suffix}`;
  const { change, onOver } = useFigure(value, formattedStr);

  // ioiti-ui: still where motion is reduced: the value as text.
  if (reduce) {
    return <span className={cn('tabular-nums', className)}>{label}</span>;
  }

  const { head, digits, tail } = partsOf(formattedStr);
  // ioiti-ui: each place counted from the last digit, whatever the figure gains or loses before it.
  const before = change ? partsOf(change.from).digits.reverse() : [];
  const now = [...digits].reverse();
  const places = Array.from({ length: Math.max(now.length, before.length) }, (_, place) => place).reverse();
  const spring = Object.entries({ stiffness, damping, mass }).filter(([, given]) => given !== undefined);
  const transition: Transition = spring.length
    ? { ...motionTransitions.springGentle, ...Object.fromEntries(spring) }
    : motionTransitions.easeSoft;

  // ioiti-ui: read as the value it shows (an aria-label on a span is not), its moving digits hidden from screen
  // readers; colours inherited (EasyUI's text was white whatever the theme). Positioned, so that the text read
  // (sr-only) stays with it: in a table's frame that scrolls, it stood out of the frame, beyond the page. As wide as its
  // digits: tabular figures of the design's font, not EasyUI's monospace at 0.58em.
  return (
    <span className={cn('relative inline-flex items-baseline tabular-nums', className)}>
      <span className="sr-only">{label}</span>
      <span aria-hidden="true" className="inline-flex items-baseline select-none">
        {!text && prefix && <span className="mr-0.5">{prefix}</span>}
        {head && <span className={BOX}>{head}</span>}
        {places.map((place) => {
          const was = change ? before[place] : now[place];
          // One that moves is drawn anew at each change: one that comes as the last ends would go on from its digits.
          const key = change && was !== now[place] ? `${place}-${change.turn}` : place;
          return <Place key={key} now={now[place]} was={was} way={change?.way ?? 1} transition={transition} onOver={onOver} />;
        })}
        {tail && <span className={BOX}>{tail}</span>}
        {!text && suffix && <span className="ml-0.5">{suffix}</span>}
      </span>
    </span>
  );
};
