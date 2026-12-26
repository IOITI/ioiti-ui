"use client";

import * as React from "react";
import { CircleAlert, CircleCheck, Info, TriangleAlert, X, type LucideIcon } from "lucide-react";
import { CLOSE_MD, TONE_LINE, TONE_SOFT, TONE_TEXT, type Tone } from "../../lib/recipes.js";
// ioiti-ui: its tone, the package's word for a status (StatusTone, docs/conventions.md).
import type { StatusTone } from "../../lib/tones.js";
import { cn } from "../../lib/utils.js";
// ioiti-ui: its × button's name in the provider's language (`status`).
import { useMessages } from "../locale-context.js";
// ioiti-ui: what is around it makes room for it as it comes and goes (Unfold's own motion).
import { useRoomMade } from "../region-context.js";

/** ioiti-ui: a StatusTone, the tones of a state (Badge's too): `neutral`, `info`, `success`, `warning`, `danger`. */
export type AlertTone = StatusTone;

// ioiti-ui: the design's tones (recipes.ts): an alert's box is the tone's faint ground and line, its icon the tone.
const TONE: Record<AlertTone, Tone> = { neutral: "neutral", info: "info", success: "positive", warning: "warning", danger: "negative" };

const tone = (alert: AlertTone, Icon: LucideIcon) => ({
  box: cn(TONE_SOFT[TONE[alert]], TONE_LINE[TONE[alert]]),
  icon: TONE_TEXT[TONE[alert]],
  Icon,
});

const tones: Record<AlertTone, { box: string; icon: string; Icon: LucideIcon }> = {
  neutral: tone("neutral", Info),
  info: tone("info", Info),
  success: tone("success", CircleCheck),
  warning: tone("warning", TriangleAlert),
  danger: tone("danger", CircleAlert),
};

export interface AlertProps extends Omit<React.ComponentProps<"div">, "title"> {
  tone?: AlertTone;
  /** Custom icon, or `false` for none. */
  icon?: React.ReactNode | false;
  dismissible?: boolean;
  /** Fires after the collapse animation finishes. */
  onDismiss?: () => void;
  /** Right-side slot, e.g. a button. */
  action?: React.ReactNode;
}

/**
 * ioiti-ui: what the page has to say, in its tone. One the application draws under a condition of its own
 * (`{error && <Alert>…</Alert>}`) unfolds as it comes into a page already there, and folds away as it goes, what is around it
 * making room; one that comes with its page is simply there.
 */
export function Alert({ tone = "neutral", onDismiss, ...alert }: AlertProps) {
  const [dismissed, setDismissed] = React.useState(false);
  // ioiti-ui: told once it has folded, unless the page has taken the whole alert away meanwhile.
  const told = React.useRef<(() => void) | undefined>(undefined);
  React.useEffect(() => {
    told.current = onDismiss;
    return () => {
      told.current = undefined;
    };
  });
  return <>{!dismissed && <Shown tone={tone} {...alert} dismiss={() => setDismissed(true)} folded={() => told.current?.()} />}</>;
}

interface ShownProps extends Omit<AlertProps, "tone" | "onDismiss"> {
  tone: AlertTone;
  dismiss: () => void;
  /** Told once it has folded, dismissed. */
  folded: () => void;
}

function Shown({ tone, icon, dismissible, dismiss, folded, action, className, children, ...props }: ShownProps) {
  const t = tones[tone];
  const words = useMessages().status;
  const box = React.useRef<HTMLDivElement>(null);
  const pressed = React.useRef(false);
  useRoomMade(box, () => pressed.current && folded());

  return (
    // Its own margins stay in it, on its way as at rest.
    <div ref={box} className="flow-root min-w-0 data-gliding:overflow-hidden">
      <div
        role={tone === "danger" || tone === "warning" ? "alert" : "status"}
        className={cn("flex items-start gap-3 rounded-xl border p-4 text-sm", t.box, className)}
        {...props}
      >
        {icon !== false && (
          <span className={cn("mt-0.5 shrink-0 [&>svg]:size-4", t.icon)}>{icon ?? <t.Icon />}</span>
        )}
        <div className="min-w-0 flex-1">{children}</div>
        {action && <div className="-my-1 shrink-0">{action}</div>}
        {dismissible && (
          <button
            type="button"
            aria-label={words.dismiss}
            onClick={() => {
              pressed.current = true;
              dismiss();
            }}
            // ioiti-ui: the design's focus ring alone (design.css), not one of its own beside it.
            className={cn(CLOSE_MD, "-mr-1.5 -mt-1.5 outline-none")}
          >
            <X />
          </button>
        )}
      </div>
    </div>
  );
}

// ioiti-ui: its props named, as every component's (exported from src/index.ts).
/** The props of `AlertTitle`: a `<p>`'s. */
export type AlertTitleProps = React.ComponentProps<"p">;

export function AlertTitle({ className, ...props }: AlertTitleProps) {
  return <p className={cn("font-medium text-foreground text-balance", className)} {...props} />;
}

// ioiti-ui: its props named, as every component's (exported from src/index.ts).
/** The props of `AlertDescription`: a `<div>`'s. */
export type AlertDescriptionProps = React.ComponentProps<"div">;

// ioiti-ui: a div, not a p: a description may hold a list, paragraphs, a Disclosure (in a p, invalid HTML).
export function AlertDescription({ className, ...props }: AlertDescriptionProps) {
  return <div className={cn("mt-0.5 text-muted-foreground text-pretty", className)} {...props} />;
}
