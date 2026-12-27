'use client';

import React, { forwardRef, useEffect, useState } from 'react';
import { motion, type HTMLMotionProps } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import { announce } from '../../lib/announce.js';
import { cn } from '../../lib/utils.js';
import { motionTransitions } from '../../lib/motion-tokens.js';
import { FADES_IN, RESHAPES, TONE_LINE, TONE_SOFT } from '../../lib/recipes.js';
import { DrawnCheck } from '../DrawnCheck.js';
import { Reshape } from '../Reshape.js';
import { useOwnKey } from '../shortcut-registry.js';

export type ButtonVariant =
  | 'default'
  | 'primary'
  | 'secondary'
  | 'outline'
  | 'ghost'
  // ioiti-ui: `danger`, the tones' word (StatusTone), where EasyUI's said `destructive`.
  | 'danger'
  | 'success'
  | 'link'
  | 'gradient';

export type ButtonSize = 'xs' | 'sm' | 'md' | 'lg' | 'icon';

export interface ButtonProps
  extends Omit<HTMLMotionProps<'button'>, 'children'> {
  /** Visual presentation style */
  variant?: ButtonVariant;
  /** Dimension scale */
  size?: ButtonSize;
  /**
   * ioiti-ui: an action under way, started by this button (a save, a send): its spinner and `loadingText` shown, and it
   * cannot be pressed again meanwhile (`loading` is for content not there yet).
   */
  pending?: boolean;
  /** Text or element displayed during loading */
  loadingText?: string;
  /**
   * ioiti-ui: the action is done (a mutation's `isSuccess`): as it becomes so, or as `pending` ends with it, a check is
   * drawn beside `doneText` for a moment, then the button is itself again. Not for one done before the button was drawn.
   * Given, true or false, the button is as wide as the widest of its words from the start: nothing beside it moves.
   */
  done?: boolean;
  /**
   * ioiti-ui: what it says once done ("Saved"), heard by a screen reader too. Without it the check stands before the
   * button's own words, and what was done is to be said elsewhere.
   */
  doneText?: string;
  /** Icon placed before the button children */
  leftIcon?: React.ReactNode;
  /** Icon placed after the button children */
  rightIcon?: React.ReactNode;
  /** Expand button to fill 100% of container width */
  fullWidth?: boolean;
  /**
   * ioiti-ui: a key that presses it, written as `useShortcut` takes them (`s`, `mod+enter`, `g o`): once however long it is
   * held, in the dialog that holds the button too, not while it is disabled or pending, nor while text is typed but with ⌘ or
   * Ctrl. A screen reader says it with its name, `ShortcutsDialog` lists it in its words, and Alt held shows it beside it.
   */
  shortcut?: string;
  /** Button content */
  children?: React.ReactNode;
}

// ioiti-ui: under a theme with an accent (accent:), a filled button is the accent's, its gradient and grain over the
// fill where the accent has them (bloom and the others), with the text they take, and a soft glow of it under; a link
// is in its colour. Under the glass material, the glass's glow (the accent's where there is one). The looks add them.
const FILLED_THEMED =
  'accent:bg-brand accent:bg-(image:--brand-fill) accent:text-brand-fill-foreground accent:shadow-[0_4px_14px_-6px_var(--brand-glow)] glass:shadow-[var(--glass-glow)]';

// ioiti-ui: under an ink material (inked:, ink.css), a button is outlined, a filled one in the ink itself, and stands on
// its relief, which a press sinks it into where motion is allowed (the relief alone goes where it is not).
const FILLED_INKED =
  'inked:border-(color:--ink) inked:shadow-(--ink-fill-shadow) inked:active:shadow-(--ink-fill-pressed) motion-safe:inked:active:[translate:var(--ink-fill-press)]';
const INKED =
  'inked:border-(color:--ink-line) inked:shadow-(--ink-control-shadow) inked:active:shadow-(--ink-control-pressed) motion-safe:inked:active:[translate:var(--ink-control-press)]';

const variantStyles: Record<ButtonVariant, string> = {
  default:
    `bg-primary text-primary-foreground hover:opacity-90 shadow-subtle border border-transparent font-medium cursor-pointer ${FILLED_THEMED} ${FILLED_INKED}`,
  primary:
    `bg-primary text-primary-foreground hover:opacity-90 shadow-subtle border border-transparent font-medium cursor-pointer ${FILLED_THEMED} ${FILLED_INKED}`,
  secondary:
    `bg-surface border border-border text-foreground hover:bg-surface-hover hover:border-border-hover cursor-pointer ${INKED}`,
  outline:
    `bg-transparent border border-border text-foreground hover:bg-surface-hover hover:border-border-hover cursor-pointer ${INKED}`,
  ghost:
    'bg-transparent text-text-secondary hover:text-foreground hover:bg-surface-hover border border-transparent cursor-pointer',
  // ioiti-ui: the design's tones (recipes.ts): soft at rest, filled under the pointer (in dark too: its soft ground's
  // `dark:` came after a plain `hover:`), the page's own colour on it.
  danger:
    `${TONE_SOFT.negative} border ${TONE_LINE.negative} hover:bg-negative dark:hover:bg-negative hover:text-background cursor-pointer`,
  success:
    `${TONE_SOFT.positive} border ${TONE_LINE.positive} hover:bg-positive dark:hover:bg-positive hover:text-background cursor-pointer`,
  link:
    'bg-transparent text-foreground underline-offset-4 hover:underline p-0 h-auto border-0 focus-ring shadow-none inline-flex cursor-pointer accent:text-brand-text',
  gradient:
    `bg-surface border border-border text-foreground hover:bg-surface-hover hover:border-border-hover relative overflow-hidden cursor-pointer ${INKED}`,
};

const sizeStyles: Record<ButtonSize, string> = {
  // ioiti-ui: the smallest, for an action on a line of text or a row of a table (an "Edit" beside a value).
  xs: 'h-6 px-2 text-xs rounded-md gap-1',
  sm: 'h-8 px-3 text-sm rounded-md gap-1.5',
  md: 'h-10 px-4.5 text-sm rounded-lg gap-2',
  lg: 'h-12 px-6 text-base rounded-lg gap-2.5',
  icon: 'size-10 p-0 rounded-lg justify-center shrink-0',
};

/**
 * ioiti-ui: an icon as tall as its button's text, beside it (an icon with no size of its own: one given its own
 * `size-*` keeps it). EasyUI left them at their own size, 24 px, twice the text of a small button.
 */
const iconSizeStyles: Record<ButtonSize, string> = {
  xs: "[&>svg:not([class*='size-'])]:size-3",
  sm: "[&>svg:not([class*='size-'])]:size-3.5",
  md: "[&>svg:not([class*='size-'])]:size-4",
  lg: "[&>svg:not([class*='size-'])]:size-5",
  icon: "[&>svg:not([class*='size-'])]:size-4",
};

/** ioiti-ui: the spinner of a busy button, as large as the icon it stands in for (it was 12 px in sm, 16 px in lg). */
const SPINNER_SIZE: Record<ButtonSize, string> = { xs: 'size-3', sm: 'size-3.5', md: 'size-4', lg: 'size-5', icon: 'size-4' };

/** ioiti-ui: the box of a button's icon, before or after its words (Button, ButtonLink). */
export function buttonIconClassName(size: ButtonSize = 'md'): string {
  return cn('inline-flex shrink-0', iconSizeStyles[size]);
}

/**
 * ioiti-ui: the box of a button's words: cut short with an ellipsis where the button is held narrower than them
 * (a `max-w-*`), its icons kept whole; they pushed the icon after them out of the button.
 */
export const BUTTON_LABEL_CLASS = 'min-w-0 truncate';

/**
 * ioiti-ui: the classes of a button of this variant and size, for a link that looks like one
 * (`components/ButtonLink.tsx`): what leads to another page is a link.
 */
export function buttonClassName({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className,
}: Pick<ButtonProps, 'variant' | 'size' | 'fullWidth'> & { className?: string }): string {
  return cn(
    'relative inline-flex items-center justify-center font-medium select-none focus-ring transition-colors duration-150',
    variantStyles[variant],
    variant !== 'link' && sizeStyles[size],
    fullWidth && 'w-full',
    className
  );
}

/** ioiti-ui: how long a button says its action is done, in milliseconds: the check drawn, then time to read it. */
const DONE_MS = 1500;

/** ioiti-ui: what a button shows of its action: its own words, under way, or done. */
type ButtonFace = 'rest' | 'pending' | 'done';

/** ioiti-ui: whether a button says its action is done: for a moment as it becomes so, and no longer than it is. */
function useSaysDone(done: boolean, words: string | undefined): boolean {
  const [was, setWas] = useState(done);
  const [says, setSays] = useState(false);
  if (was !== done) {
    setWas(done);
    setSays(done);
  }
  useEffect(() => {
    if (!says) return;
    if (words) announce(words);
    const timer = setTimeout(() => setSays(false), DONE_MS);
    return () => clearTimeout(timer);
  }, [says, words]);
  return says;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      // ioiti-ui: `pending`, the package's word for an action under way, where EasyUI's said `isLoading`.
      pending: isLoading = false,
      loadingText,
      done,
      doneText,
      leftIcon,
      rightIcon,
      fullWidth = false,
      shortcut,
      disabled,
      className,
      children,
      type = 'button',
      ...props
    },
    ref
  ) => {
    const isDisabled = disabled || isLoading;
    // ioiti-ui: its own element, which its key presses.
    const button = useOwnKey(shortcut, ref);
    const saysDone = useSaysDone(Boolean(done) && !isLoading, doneText);
    const face: ButtonFace = isLoading ? 'pending' : saysDone ? 'done' : 'rest';
    const wordsOf = (each: ButtonFace) => (each === 'pending' ? loadingText : each === 'done' ? doneText : undefined) || children;
    // ioiti-ui: words that take the place of others fade in. The same ones stay as they are, what stands before them changed:
    // "Save" would go and come back as its spinner does.
    const [last, setLast] = useState({ face, fades: false, moved: false });
    if (last.face !== face) setLast({ face, fades: wordsOf(face) !== wordsOf(last.face), moved: true });
    // ioiti-ui: what comes in a button already drawn fades in; one just drawn is simply there.
    const comes = done === undefined && last.moved && FADES_IN;

    // ioiti-ui: what each face holds: an icon, or the spinner or the check in its place, then the words (none in a button
    // that is an icon: the spinner stood beside it). A face not shown keeps its room without moving, its check drawn as it
    // is shown.
    const faceOf = (each: ButtonFace) => {
      const shown = each === face;
      const words = size === 'icon' && each !== 'rest' ? null : wordsOf(each);
      return (
        <>
          {each === 'pending' && <Loader2 key="spinner" className={cn('shrink-0', shown && 'animate-spin', comes, SPINNER_SIZE[size ?? 'md'])} />}
          {each === 'done' && (shown ? <DrawnCheck className={cn('shrink-0', SPINNER_SIZE[size ?? 'md'])} /> : <span className={cn('shrink-0', SPINNER_SIZE[size ?? 'md'])} />)}
          {each === 'rest' && leftIcon && <span className={cn(buttonIconClassName(size), comes)}>{leftIcon}</span>}
          {words && (
            <span key={last.fades ? each : 'words'} className={cn(BUTTON_LABEL_CLASS, last.fades && comes)}>
              {words}
            </span>
          )}
          {each === 'rest' && rightIcon && <span className={cn(buttonIconClassName(size), comes)}>{rightIcon}</span>}
        </>
      );
    };

    return (
      <motion.button
        ref={button}
        type={type}
        disabled={isDisabled}
        whileTap={isDisabled ? undefined : { scale: 0.97 }}
        transition={motionTransitions.springSnappy}
        aria-busy={isLoading}
        className={buttonClassName({
          variant,
          size,
          fullWidth,
          className: cn(
            // ioiti-ui: what it has done is said at full strength, even with nothing left to press it for.
            isDisabled && (saysDone ? 'cursor-not-allowed pointer-events-none' : 'opacity-50 cursor-not-allowed pointer-events-none'),
            // ioiti-ui: its dimming fades, and its width glides to its new words.
            'transition-[color,background-color,border-color,opacity]',
            RESHAPES,
            className
          ),
        })}
        {...props}
      >
        {/* Subtle shimmer gradient for gradient variant */}
        {variant === 'gradient' && (
          <div
            className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-fast pointer-events-none"
            aria-hidden="true"
          />
        )}

        {/* ioiti-ui: told whether its action is done, its faces lie one over another, so that it is as wide as the widest;
            the one shown fades in where its words are others, those it stands in for gone at once: two words are never
            read through each other. */}
        {done === undefined ? (
          <Reshape of={`${face} ${typeof wordsOf(face) === 'string' ? wordsOf(face) : ''}`}>{faceOf(face)}</Reshape>
        ) : (
          <span className="grid min-w-0 gap-[inherit]">
            {(['rest', 'pending', 'done'] as const).map((each) => (
              <span
                key={each}
                className={cn(
                  'col-start-1 row-start-1 inline-flex min-w-0 items-center justify-center gap-[inherit]',
                  each !== face ? 'opacity-0' : last.fades && 'transition-opacity duration-150 ease-fast'
                )}
                style={each === face ? undefined : { visibility: 'hidden' }}
              >
                {faceOf(each)}
              </span>
            ))}
          </span>
        )}
      </motion.button>
    );
  }
);

Button.displayName = 'Button';
