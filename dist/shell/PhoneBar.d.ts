import type { ElementType, ReactNode, RefObject } from 'react';
import type { SidebarSection } from '../components/ui/sidebar.js';
/** What the bar of a phone is told (AppShell's `phoneBar`): where each part of the top bar goes. */
export interface PhoneBarOptions {
    /**
     * Beside the page's name, always in sight: the one or two things looked at all day (a `StatusIsland`, a
     * `NotificationBell`), which open in the bar. Nothing by default.
     */
    end?: ReactNode;
    /**
     * At the head of the menu, beside the application's name: the rest of the top bar's end (the account, the look). The whole
     * of it (`topBarEnd`) by default, so that nothing is lost; `null` for nothing.
     */
    menuEnd?: ReactNode;
    /** Opens the application's search (a `SpotlightSearch`): the menu then has a "Go to a page…" under the thumb. */
    onSearch?: () => void;
}
/** The props of `PhoneBar`. */
export interface PhoneBarProps extends PhoneBarOptions {
    /** The menu, as the sidebar takes it. */
    sections: SidebarSection[];
    activeId: string;
    linkComponent?: ElementType;
    /** The application's name and its mark, at the head of the menu, and what is at its foot: the sidebar's. */
    header: ReactNode;
    footer?: ReactNode;
    /** The trail's first step: in the menu too, where it is none of its pages. */
    home: {
        label: string;
        href: string;
    };
    /** The top bar's states (`topBarChips`). */
    chips?: ReactNode;
    pending: boolean;
    /** What the page scrolls in, the window or a frame of its own: the bar is fixed over the one, or stands over the other. */
    scroller: RefObject<HTMLElement | null>;
    fixed: boolean;
    /** The address of the page shown. */
    pathname: string;
    /** The menu's name for the page shown, where the trail has no step of its own for it (the first page). */
    entry?: string;
}
/**
 * The shell of a phone, in one bar at the foot of the page, where the thumb is: where the page is (a step up, the section,
 * its name), the states, what is looked at all day. Pressed or drawn up, it grows into the whole menu; what else it
 * holds opens in it as well, its title and its close button where the thumb already is. A page read down gets its room: the
 * bar closes around the page's name and what must not be missed. Internal: AppShell draws it (`phoneBar`).
 */
export declare function PhoneBar({ sections: given, activeId, linkComponent, header, footer, home, chips, end, menuEnd, onSearch, pending, scroller, fixed, pathname, entry, }: PhoneBarProps): import("react").JSX.Element;
