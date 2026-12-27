'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Check,
  X,
  AlertTriangle,
  AlertCircle,
  Info,
  Trash2,
  Undo2
} from 'lucide-react';
import { cn } from '../../lib/utils.js';
import { motionEntrances } from '../../lib/motion-recipes.js';
import { CLOSE_SM, PRESSABLE, TOAST, TONE_TEXT } from '../../lib/recipes.js';
// ioiti-ui: its words in the provider's language; a toast without a title said to its developer.
import { devWarn } from '../../lib/dev.js';
import { CrossFade } from '../CrossFade.js';
import { DrawnCheck } from '../DrawnCheck.js';
import { Swept } from '../Swept.js';
import { useMessages } from '../locale-context.js';
// ioiti-ui: its tone, the package's word for a status (StatusTone, docs/conventions.md), as Toast's, where EasyUI's
// took a `variant`.
import type { StatusTone } from '../../lib/tones.js';

export type UndoToastPosition =
  | 'top-left'
  | 'top-center'
  | 'top-right'
  | 'bottom-left'
  | 'bottom-center'
  | 'bottom-right';

export interface UndoToastProps {
  /** Visibility state */
  open?: boolean;
  /**
   * Toast message title (e.g. "File deleted"). ioiti-ui: what was done, which only the application knows: without one,
   * "Done" in the provider's language (EasyUI's "Project archived"), and in development the toast says so in the console.
   */
  title?: string;
  /**
   * Secondary description or metadata. ioiti-ui: "Changes will be permanent in a few seconds" in the provider's language
   * by default.
   */
  description?: string;
  /** Undo action button label. ioiti-ui: "Undo" in the provider's language by default. */
  undoLabel?: string;
  /** Restored state message when Undo is triggered. ioiti-ui: "Restored successfully" in the provider's language by default. */
  restoredMessage?: string;
  /** Duration in milliseconds before automatic dismissal */
  duration?: number;
  /**
   * ioiti-ui: what was done, a StatusTone (its icon): `neutral` by default (a bin: a removal), `info`, `success`,
   * `warning`; `danger`, read out at once.
   */
  tone?: StatusTone;
  /** Toast screen placement */
  position?: UndoToastPosition;
  /** Callback fired when user clicks Undo */
  onUndo?: () => void;
  /** Callback fired when toast finishes timer or is closed */
  onDismiss?: () => void;
  /** Whether to show the countdown bar */
  showProgress?: boolean;
  /** Custom icon */
  icon?: React.ReactNode;
  /** Custom class name */
  className?: string;
  /** ioiti-ui: classes for the positioned wrapper, e.g. to clear a bar fixed at the bottom (as Toast's). */
  wrapperClassName?: string;
  /** ioiti-ui: the positioned wrapper's style: lifted above a bar at the bottom of the page (ToastProvider). */
  wrapperStyle?: React.CSSProperties;
  /** ioiti-ui: once it has left, its exit played (as Toast's). */
  onExitComplete?: () => void;
}

// ioiti-ui: the action beside a toast's words, the same as Toast's: a small button raised on the toast.
const TOAST_ACTION_CLASS =
  'inline-flex shrink-0 items-center gap-1 px-2.5 py-1 rounded-md border border-border bg-surface-raised text-sm font-medium text-foreground transition-[color,background-color,border-color,scale] hover:bg-surface-hover hover:border-border-hover focus-ring';

export const UndoToast: React.FC<UndoToastProps> = ({
  open = true,
  title: givenTitle,
  description: givenDescription,
  undoLabel: givenUndoLabel,
  restoredMessage: givenRestoredMessage,
  duration = 5000,
  // ioiti-ui: its tone, `neutral` by default (its bin), where EasyUI's took a `variant`.
  tone = 'neutral',
  position = 'bottom-center',
  onUndo,
  onDismiss,
  showProgress = true,
  icon,
  className,
  wrapperClassName,
  wrapperStyle,
  onExitComplete,
}) => {
  // ioiti-ui: its words in the provider's language, the ones given over them. A title the application gives: "Done"
  // names nothing that was done (EasyUI's "Project archived" was one application's word).
  const words = useMessages().toast;
  const title = givenTitle ?? words.undoTitle;
  const description = givenDescription ?? words.undoDescription;
  const undoLabel = givenUndoLabel ?? words.undo;
  const restoredMessage = givenRestoredMessage ?? words.restored;
  const untitled = givenTitle === undefined;
  useEffect(() => {
    if (open && untitled) devWarn('undo-toast-untitled');
  }, [open, untitled]);
  // ioiti-ui: shown a render after its frame, the live region its words are said in (below).
  const [isVisible, setIsVisible] = useState(false);
  const [isRestored, setIsRestored] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  // ioiti-ui: its time stops while it is held, to be swept away or let go of.
  const [isHeld, setIsHeld] = useState(false);
  const isPaused = isFocused || isHeld;
  const [progress, setProgress] = useState(100);

  const remainingTimeRef = useRef<number>(duration);
  const requestRef = useRef<number | null>(null);
  // ioiti-ui: the caller's callback through a ref: a new one at each render of the caller restarted the countdown.
  const onDismissRef = useRef(onDismiss);
  onDismissRef.current = onDismiss;

  useEffect(() => {
    setIsVisible(open);
    if (open) {
      setIsRestored(false);
      // ioiti-ui: nothing stops it as it opens. A pause from its last time outlived it (its Close or Undo pressed with
      // the mouse took the focus, and was gone with the toast before the focus could leave it): its bar stood still,
      // and it stayed open.
      setIsFocused(false);
      setProgress(100);
      remainingTimeRef.current = duration;
    }
  }, [open, duration]);


  const handleDismiss = useCallback(() => {
    setIsVisible(false);
    onDismissRef.current?.();
  }, []);

  const handleUndoClick = () => {
    if (isRestored) return;
    setIsRestored(true);
    if (requestRef.current) cancelAnimationFrame(requestRef.current);
    onUndo?.();
    setTimeout(() => {
      handleDismiss();
    }, 1400);
  };

  // ioiti-ui: the time left is kept at each frame, so that a pause takes up where it stopped, and the bar shows what
  // is left of the whole (EasyUI's went back to full after a pause, its time being the rest).
  useEffect(() => {
    if (!isVisible || isRestored || duration <= 0 || isPaused) return;

    const localStartTime = Date.now();
    const left = remainingTimeRef.current;

    const animate = () => {
      const elapsed = Date.now() - localStartTime;
      remainingTimeRef.current = Math.max(0, left - elapsed);
      setProgress((remainingTimeRef.current / duration) * 100);

      if (remainingTimeRef.current <= 0) {
        handleDismiss();
      } else {
        requestRef.current = requestAnimationFrame(animate);
      }
    };

    requestRef.current = requestAnimationFrame(animate);

    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [isVisible, isPaused, isRestored, duration, handleDismiss]);

  const positionClasses: Record<UndoToastPosition, string> = {
    'top-left': 'top-5 left-5 items-start',
    // ioiti-ui: as wide as its words, up to the window's margins: put at the middle, it had half of the window for them.
    'top-center': 'top-5 left-1/2 w-max max-w-[calc(100vw-2.5rem)] -translate-x-1/2 items-center',
    'top-right': 'top-5 right-5 items-end',
    // ioiti-ui: above the bar of a phone, drawn in a page of a shell that has one (AppShell's `phoneBar`).
    'bottom-left': 'bottom-[calc(var(--phone-bar-room,0px)+1.25rem)] left-5 items-start',
    'bottom-center': 'bottom-[calc(var(--phone-bar-room,0px)+1.25rem)] left-1/2 w-max max-w-[calc(100vw-2.5rem)] -translate-x-1/2 items-center',
    'bottom-right': 'bottom-[calc(var(--phone-bar-room,0px)+1.25rem)] right-5 items-end',
  };

  // ioiti-ui: drawn by its tone (StatusTone), `danger` where EasyUI's variant said `error`.
  const getToneIcon = () => {
    if (icon) return icon;
    switch (tone) {
      case 'success':
        return <Check className={cn('size-4', TONE_TEXT.positive)} />;
      case 'warning':
        return <AlertTriangle className={cn('size-4', TONE_TEXT.warning)} />;
      case 'danger':
        return <AlertCircle className={cn('size-4', TONE_TEXT.negative)} />;
      case 'info':
        return <Info className={cn('size-4', TONE_TEXT.info)} />;
      default:
        return <Trash2 className="size-4 text-muted-foreground" />;
    }
  };

  return (
    <div
      className={cn(
        // ioiti-ui: above the sheets, the dialogs and the drawer (z-50), put in document.body after the page it is
        // in: on their layer, their scrim covered it, its action out of reach. Under the hints (z-[60]).
        'fixed z-[55] pointer-events-none flex flex-col',
        positionClasses[position],
        wrapperClassName
      )}
      style={wrapperStyle}
      // ioiti-ui: its frame is the live region, there before its words: they are put in it a render after it, and are
      // said then (a region drawn with its words, as the toast was, is missed by some screen readers). Politely, or at
      // once for what went wrong (alert).
      role={tone === 'danger' ? 'alert' : 'status'}
    >
      <AnimatePresence onExitComplete={onExitComplete}>
        {isVisible && (
          // ioiti-ui: pushed sideways or to its edge, it is closed, as by its button.
          <Swept key="toast" edge={position.startsWith('top') ? 'top' : 'bottom'} onSwept={handleDismiss} onHeld={setIsHeld}>
          <motion.div
            layout
            // ioiti-ui: from the edge it leaves by, as every toast and bar (motion-recipes.ts).
            {...motionEntrances.bar(position.startsWith('top') ? 'top' : 'bottom')}
            // ioiti-ui: the time runs on under the pointer (EasyUI's stopped there); it stops only while the keyboard
            // is in it, the time to reach Undo for who cannot see the bar or point at it. A pointer moves the focus in
            // only by pressing Undo or Close, which end it.
            onFocus={() => setIsFocused(true)}
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setIsFocused(false);
            }}
            // ioiti-ui: a toast's surface (recipes.ts), as Toast's; glass under the glass material (glass-float).
            className={cn(
              TOAST,
              'pointer-events-auto relative overflow-hidden p-4 min-w-[280px] sm:min-w-[340px] max-w-md font-sans select-none',
              className
            )}
          >
            <div className="flex items-center justify-between gap-3 relative z-10">
              {/* Icon / Status indicator */}
              <div className="size-8 rounded-lg bg-surface-raised border border-border flex items-center justify-center shrink-0">
                {isRestored ? (
                  // ioiti-ui: drawn, as every action that is done.
                  <DrawnCheck className={cn('size-4', TONE_TEXT.positive)} />
                ) : (
                  getToneIcon()
                )}
              </div>

              {/* Text copy */}
              {/* ioiti-ui: what is restored said in the place of what was done, the two crossing. */}
              <div data-words className="relative flex-1 min-w-0 pr-1 select-text">
                <CrossFade of={isRestored ? 'restored' : 'done'}>
                  <p className="text-sm font-medium text-foreground line-clamp-2 break-words text-balance">
                    {isRestored ? restoredMessage : title}
                  </p>
                  {description && !isRestored && (
                    <p className="text-xs text-muted-foreground line-clamp-2 break-words mt-0.5 text-pretty">
                      {description}
                    </p>
                  )}
                </CrossFade>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-1.5 shrink-0">
                {!isRestored && (
                  <button
                    type="button"
                    onClick={handleUndoClick}
                    className={cn(TOAST_ACTION_CLASS, PRESSABLE)}
                  >
                    <Undo2 className="size-3.5 text-muted-foreground" />
                    <span>{undoLabel}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleDismiss}
                  className={cn(CLOSE_SM, 'focus-ring')}
                  aria-label={words.close}
                >
                  <X />
                </button>
              </div>
            </div>

            {/* Live Progress Bar countdown indicator */}
            {showProgress && !isRestored && (
              <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-border">
                {/* ioiti-ui: the time left in the accent, where the theme has one (accent:). Its width set at each frame,
                    with no transition: EasyUI's (50 ms), started again at each frame, never left its start, and the bar
                    stood full. */}
                <div
                  className="h-full bg-foreground accent:bg-brand"
                  style={{ width: `${progress}%` }}
                />
              </div>
            )}
          </motion.div>
          </Swept>
        )}
      </AnimatePresence>
    </div>
  );
};
