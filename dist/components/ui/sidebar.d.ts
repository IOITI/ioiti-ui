import * as React from "react";
/** A badge's tone: `neutral` (a count), `warning` or `danger`, a status's words (StatusTone). */
export type SidebarBadgeTone = "neutral" | "warning" | "danger";
export type SidebarChild = {
    id: string;
    label: string;
    badge?: string | number;
    badgeTone?: SidebarBadgeTone;
    href?: string;
};
export type SidebarItem = {
    id: string;
    label: string;
    icon?: React.ReactNode;
    badge?: string | number;
    badgeTone?: SidebarBadgeTone;
    children?: SidebarChild[];
    href?: string;
};
export type SidebarSection = {
    id?: string;
    title?: string;
    foldable?: boolean;
    place?: "footer";
    items: SidebarItem[];
};
/**
 * ioiti-ui: what badges say while they are out of sight (an entry closed, a section folded, the rail): nothing, a
 * count (neutral), or the gravest state among them.
 */
export declare function gravestBadge(entries: readonly {
    badge?: string | number;
    badgeTone?: SidebarBadgeTone;
}[]): SidebarBadgeTone | null;
/**
 * ioiti-ui: what a screen reader hears of badges out of sight, after the name of what holds them ("Orders, with a
 * warning"), and the rail's tip says after it: in the provider's language.
 */
export declare function useUnseenWords(): Record<SidebarBadgeTone, string>;
/** ioiti-ui: the dot that says badges are out of sight, in the gravest tone among them; a count's in grey. */
export declare function UnseenDot({ tone, className }: {
    tone: SidebarBadgeTone;
    className?: string;
}): React.JSX.Element;
/** Use inside `header` / `footer` to adapt to the icon-only state. */
export declare const useSidebar: () => {
    collapsed: boolean;
};
export interface SidebarProps {
    sections: SidebarSection[];
    activeId: string;
    /** ioiti-ui: optional; an entry with an `href` leads there by itself. */
    onActiveChange?: (id: string) => void;
    /**
     * ioiti-ui: what draws an entry that has an `href` (the router's link, given `href`); the
     * application's link (LinkProvider) by default, else `a`.
     */
    linkComponent?: React.ElementType;
    header?: React.ReactNode;
    footer?: React.ReactNode;
    collapsed?: boolean;
    defaultCollapsed?: boolean;
    onCollapsedChange?: (collapsed: boolean) => void;
    /**
     * ioiti-ui: where the browser keeps the reader's choice of the rail (`localStorage`), so that the sidebar opens as
     * it was left; `defaultCollapsed` until a choice is kept. Not kept without it, nor while `collapsed` is given.
     */
    collapsedStorageKey?: string;
    mobileOpen?: boolean;
    onMobileOpenChange?: (open: boolean) => void;
    /**
     * ioiti-ui: the id of the drawer a phone shows, for the control that opens it to name (`aria-controls`, as AppShell's
     * does).
     */
    drawerId?: string;
    className?: string;
}
export declare function Sidebar({ collapsed: collapsedProp, defaultCollapsed, onCollapsedChange, collapsedStorageKey, mobileOpen: mobileProp, onMobileOpenChange, drawerId, className, ...content }: SidebarProps): React.JSX.Element;
/** The props of `SidebarTrigger`: a `<button>`'s. */
export type SidebarTriggerProps = React.ComponentProps<"button">;
/** Put anywhere (e.g. your top bar). Only visible below md. ioiti-ui: named in the provider's language ("Open navigation"). */
export declare function SidebarTrigger({ className, ...props }: SidebarTriggerProps): React.JSX.Element;
type PanelProps = Pick<SidebarProps, "sections" | "activeId" | "onActiveChange" | "header" | "footer" | "linkComponent"> & {
    collapsed: boolean;
    onToggle?: () => void;
    onNavigate?: () => void;
    /**
     * ioiti-ui: for a thumb (the menu of AppShell's bar on a phone): its rows 44 px high, its foot in two columns, no higher
     * than what it holds. In a window too low for its list to scroll between its head and its foot, they scroll with it.
     */
    touch?: boolean;
};
/** ioiti-ui: what the sidebar, its drawer and the bar of a phone (AppShell's `phoneBar`) hold: one menu, drawn once. */
export declare function SidebarPanel({ sections, activeId, onActiveChange, linkComponent, header, footer, collapsed, onToggle, onNavigate, touch, }: PanelProps): React.JSX.Element;
export {};
