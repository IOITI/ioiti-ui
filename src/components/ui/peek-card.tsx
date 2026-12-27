'use client';

// ioiti-ui: reworked around EasyUI's card (its look, motion and placement). EasyUI's wrapped the trigger in a second tab
// stop and opened on any click, which also followed the link inside. Here the trigger keeps its own focus and
// click, the card opens on hover, on keyboard focus and on a first tap (touch), and it is drawn in document.body
// (a table's overflow cut it). The payment card it showed by default (customer, e-mail copy) is gone: the content
// is the caller's.

import React, { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { cn } from '../../lib/utils.js';
import { motionEntrances } from '../../lib/motion-recipes.js';
import { comeFrom, previews } from '../../lib/passing.js';
import type { Passed } from '../../lib/passing.js';
import { FLOATING } from '../../lib/recipes.js';
import { useLinkComponent } from '../link-context.js';
// ioiti-ui: its link's words in the provider's language (`layout`).
import { useMessages } from '../locale-context.js';

export interface PeekCardProps {
  /** Trigger element (e.g. text link, badge, invoice pill). ioiti-ui: one element, which keeps its own focus and click. */
  children: React.ReactElement;
  /** Custom peek preview renderer. ioiti-ui: called only while the card is open: what it reads is read then. */
  renderContent: () => React.ReactNode;
  /** Hover delay in milliseconds */
  delay?: number;
  /** Placement preference: 'top' | 'bottom' | 'auto' */
  placement?: 'top' | 'bottom' | 'auto';
  /**
   * ioiti-ui: on a touch screen, the first tap on the trigger opens the card instead of following the trigger's link;
   * a second tap follows it, and so does the card's own link. Off, a tap follows the link at once.
   */
  openOnTap?: boolean;
  /** ioiti-ui: the card's own link to what it shows ("Open"), drawn by `linkComponent`. */
  href?: string;
  /** ioiti-ui: that link's words; the provider's language's by default ("Open"). */
  hrefLabel?: string;
  linkComponent?: React.ElementType;
  /** Custom class name for trigger */
  className?: string;
}

const CARD_WIDTH = 288;
const MARGIN = 8;

interface Place {
  left: number;
  top: number;
  side: 'top' | 'bottom';
}

export const PeekCard: React.FC<PeekCardProps> = ({
  children,
  renderContent,
  delay = 200,
  placement = 'auto',
  openOnTap = true,
  href,
  hrefLabel: givenHrefLabel,
  linkComponent,
  className,
}) => {
  // ioiti-ui: the application's link (LinkProvider) unless one is given.
  const LinkComponent = useLinkComponent(linkComponent);
  // ioiti-ui: the provider's word unless one is given.
  const words = useMessages().layout;
  const hrefLabel = givenHrefLabel ?? words.open;
  const [isOpen, setIsOpen] = useState(false);
  const [place, setPlace] = useState<Place | null>(null);
  const triggerRef = useRef<HTMLSpanElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const openTimer = useRef<number | null>(null);
  const closeTimer = useRef<number | null>(null);
  const lastPointer = useRef<string>('mouse');
  const id = useId();

  const clearTimers = () => {
    if (openTimer.current) window.clearTimeout(openTimer.current);
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    openTimer.current = null;
    closeTimer.current = null;
  };

  // ioiti-ui: one preview after another (passing.ts): there at once, from where the one before it was.
  const self = useRef<Passed>(null);
  self.current ??= { box: () => cardRef.current, close: () => close() };
  const [passed, setPassed] = useState(false);
  const from = useRef<DOMRect | null>(null);

  const open = useCallback(() => {
    clearTimers();
    from.current = previews.open(self.current!, triggerRef.current?.getBoundingClientRect());
    setPassed(from.current !== null);
    setIsOpen(true);
  }, []);

  const close = useCallback(() => {
    clearTimers();
    setIsOpen(false);
  }, []);

  // A moment to move from the trigger into the card, which is elsewhere in the page.
  const closeSoon = () => {
    if (openTimer.current) window.clearTimeout(openTimer.current);
    openTimer.current = null;
    closeTimer.current = window.setTimeout(close, 120);
  };

  const openSoon = () => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    closeTimer.current = null;
    if (isOpen || openTimer.current) return;
    if (previews.warm()) return open();
    previews.awaited(self.current!);
    openTimer.current = window.setTimeout(open, delay);
  };

  useEffect(() => clearTimers, []);

  // Auto: prefer top unless space above is tight (< 220px). ioiti-ui: centred on the trigger, kept inside the window.
  useLayoutEffect(() => {
    if (!isOpen || !triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const spaceAbove = rect.top;
    const spaceBelow = window.innerHeight - rect.bottom;
    const side =
      placement === 'auto' ? (spaceAbove < 220 && spaceBelow > spaceAbove ? 'bottom' : 'top') : placement;
    const width = Math.min(CARD_WIDTH, window.innerWidth - MARGIN * 2);
    const left = Math.min(Math.max(rect.left + rect.width / 2 - width / 2, MARGIN), window.innerWidth - width - MARGIN);
    setPlace({ left, top: side === 'top' ? rect.top - MARGIN : rect.bottom + MARGIN, side });
  }, [isOpen, placement]);

  useLayoutEffect(() => {
    if (place && cardRef.current && from.current) comeFrom(cardRef.current, from.current);
    from.current = null;
  }, [place]);
  useLayoutEffect(() => {
    if (isOpen && cardRef.current) cardRef.current.style.visibility = '';
    if (!isOpen) previews.closed(self.current!);
  }, [isOpen]);
  useEffect(() => {
    const layer = self.current!;
    return () => previews.forget(layer);
  }, []);

  // Closed by a tap or a click elsewhere, Escape, a scroll or a new size of the window (it would be left behind).
  useEffect(() => {
    if (!isOpen) return;
    const outside = (event: PointerEvent) => {
      const target = event.target as Node;
      if (!triggerRef.current?.contains(target) && !cardRef.current?.contains(target)) close();
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close();
    };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    window.addEventListener('scroll', close, true);
    window.addEventListener('resize', close);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('keydown', escape);
      window.removeEventListener('scroll', close, true);
      window.removeEventListener('resize', close);
    };
  }, [isOpen, close]);

  const trigger = React.cloneElement(children as React.ReactElement<Record<string, unknown>>, {
    'aria-describedby': isOpen ? id : undefined,
  });

  return (
    <span
      ref={triggerRef}
      className={cn('inline', className)}
      onPointerDownCapture={(event) => {
        lastPointer.current = event.pointerType;
      }}
      onPointerEnter={(event) => {
        if (event.pointerType !== 'touch') openSoon();
      }}
      onPointerLeave={(event) => {
        if (event.pointerType !== 'touch') closeSoon();
      }}
      // A first tap opens the card; the link it is on is followed by a second.
      onClickCapture={(event) => {
        if (!openOnTap || lastPointer.current !== 'touch' || isOpen) return;
        event.preventDefault();
        event.stopPropagation();
        open();
      }}
      onFocus={(event) => {
        // Keyboard focus only: a click focuses a link too, and follows it.
        let keyboard = true;
        try {
          keyboard = (event.target as Element).matches(':focus-visible');
        } catch {
          keyboard = true;
        }
        if (keyboard) openSoon();
      }}
      onBlur={(event) => {
        if (!cardRef.current?.contains(event.relatedTarget as Node | null)) closeSoon();
      }}
    >
      {/* Anchor Trigger Component */}
      {trigger}

      {/* Floating Connected Peek Card */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {isOpen && place && (
              <div
                className="fixed z-50"
                style={{
                  left: place.left,
                  top: place.top,
                  width: Math.min(CARD_WIDTH, window.innerWidth - MARGIN * 2),
                  transform: place.side === 'top' ? 'translateY(-100%)' : undefined,
                }}
              >
                <motion.div
                  ref={cardRef}
                  id={id}
                  // ioiti-ui: arrives and leaves as everything that floats beside its trigger (motion-recipes.ts).
                  {...motionEntrances.floating(place.side)}
                  {...(passed ? { initial: false } : {})}
                  onPointerEnter={() => {
                    if (closeTimer.current) window.clearTimeout(closeTimer.current);
                    closeTimer.current = null;
                  }}
                  onPointerLeave={(event) => {
                    if (event.pointerType !== 'touch') closeSoon();
                  }}
                  // ioiti-ui: what floats beside its trigger (FLOATING), its words in the label grey; glass under the glass
                  // material (glass-float).
                  className={cn(FLOATING, 'w-full p-4 text-left text-sm text-text-secondary cursor-default')}
                >
                  {renderContent()}
                  {href && (
                    <div className="mt-3 border-t border-border pt-2.5">
                      <LinkComponent
                        href={href}
                        onClick={close}
                        className="inline-flex items-center gap-1.5 font-medium text-foreground underline-offset-4 hover:underline"
                      >
                        {hrefLabel}
                        <ArrowRight className="size-4" aria-hidden="true" />
                      </LinkComponent>
                    </div>
                  )}
                </motion.div>
              </div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </span>
  );
};
