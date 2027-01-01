import type { ComponentProps, ElementType, ReactNode } from 'react';
import type { ErrorBoundaryProps } from '../components/ErrorBoundary.js';
import type { Menu } from './navigation.js';
import type { PhoneBarOptions } from './PhoneBar.js';
export interface AppShellProps<S extends string = string> {
    /** The application's menu: the sidebar lists it, the trail of the top bar says where the page is in it. */
    menu: Menu<S>;
    /** The address of the page shown (the router's: `useLocation().pathname`; RouterAppShell gives it). */
    pathname: string;
    /**
     * The part of the page the address shows (the router's `useLocation().hash`: `#rules`; RouterAppShell gives it):
     * the page scrolls to it once it is there, as the browser does for a page it loads, for a link from another page
     * too (a part the page draws late is waited for, 3 s at most).
     */
    hash?: string;
    /**
     * The address's query (the router's `useLocation().search`: `?tab=open`; RouterAppShell gives it): which entry of
     * the menu the page is, for a menu whose entries say values of the query (a page's tab, `/orders?tab=open`).
     */
    search?: string;
    /**
     * Which visit to a page this is, among those the browser keeps (the router's `useLocation().key`; RouterAppShell gives
     * it): the shell keeps how far down each was scrolled and the link it was left by, while it is open, for `returned`.
     */
    visitKey?: string;
    /**
     * Whether the page was come back to, by Back or Forward (the router's `useNavigationType() === 'POP'`; RouterAppShell gives
     * it): it is then where it was scrolled, once its content is there, the row that was opened marked for a moment.
     */
    returned?: boolean;
    /** The page. */
    children: ReactNode;
    /** The name at the top of the sidebar; IoitiProvider's `appName` by default. */
    appName?: string;
    /** A line under the name (a version: `v1.2.0`). */
    appDetail?: ReactNode;
    /** The square beside the name; the name's first letter by default. */
    brandMark?: ReactNode;
    /** In place of the name and its mark, at the top of the sidebar. */
    sidebarHeader?: ReactNode;
    /** At the bottom of the sidebar, above its Collapse button: a sign-out (SidebarFooterButton). */
    sidebarFooter?: ReactNode;
    /**
     * States the user must not miss, after the trail: a StateChip each while they are few, or all of them in one
     * StateSummary; nothing takes room while there is none.
     */
    topBarChips?: ReactNode;
    /** The right end of the top bar (search, notifications…): the theme button by default, `null` for nothing. */
    topBarEnd?: ReactNode;
    /**
     * On a phone (under 768px), one bar at the foot of the page, under the thumb, in place of the top bar and of the drawer: where
     * the page is, a step up, the states (`topBarChips`), and the whole menu once it is pressed or drawn up. What opens from
     * it opens in it. `true`, or what else it holds: `PhoneBarOptions`. The window scrolls the page then, which a phone's
     * browser draws under the clock and under its own bar. A wider window keeps its sidebar and its top bar.
     * @default false
     */
    phoneBar?: boolean | PhoneBarOptions;
    /** The pages that take the whole width (an editor beside its preview, a chart); the others stop at 80rem. */
    isWide?: (pathname: string) => boolean;
    /**
     * Which page an address shows: the page moves (fades out, the next rising in) only between two, and opens at
     * its top. Addresses of one page change it in place, where it was scrolled: its tabs, a record's sheet over its
     * list (`/rules/:id` is `/rules`), a redirect to its first tab. Each address is a page of its own by default.
     */
    pageOf?: (pathname: string) => string;
    /** The first step of the trail: Home (`/`), in the provider's language, by default. */
    home?: {
        label: string;
        href: string;
    };
    /** What draws the menu's links; the application's (LinkProvider) by default. */
    linkComponent?: ElementType;
    defaultCollapsed?: boolean;
    /**
     * Where the browser keeps the reader's choice of the folded sidebar (the rail: ⌘B, Collapse), so that every page
     * opens it as it was left (`'app.sidebar.collapsed'`); `defaultCollapsed` until a choice is kept. Not kept without it.
     */
    collapsedStorageKey?: string;
    /**
     * The list of the keyboard shortcuts registered with a description (useShortcut), on `?`; `false` for none.
     * @default true
     */
    shortcutsDialog?: boolean;
    /** Classes of the frame, which fills the window (`h-dvh`); drawn in a box of a page (a demo): `h-full`. */
    className?: string;
    /**
     * Whether its pages name the browser's tab (PageHeader): yes, unless it is drawn inside another shell (a demo in
     * a page, which names the tab itself).
     */
    tabTitle?: boolean;
    /**
     * What a page that throws as it draws shows in its place, the sidebar and the top bar kept: an ErrorState by default
     * (Try again draws it again; another page clears it). A node, or a function given the error and `reset`; `false` for
     * no boundary of the shell's (the application's own, or the router's error page, catch it then).
     */
    errorFallback?: ErrorBoundaryProps['fallback'] | false;
    /**
     * The next page is on its way (a router loading its data or its code: `useNavigation().state === 'loading'`): a thin
     * bar under the top bar, after a moment (a quick change shows nothing), and the page said busy to screen readers.
     */
    pending?: boolean;
}
/**
 * The frame of every page: the sidebar (beside the page from md up, a drawer below; ⌘B folds it),
 * the top bar with the trail of where the page is, and the page itself, which scrolls on its own
 * under the top bar. A page names itself with PageHeader. On a phone, `phoneBar` holds both in one bar
 * at the foot of the page.
 */
export declare function AppShell<S extends string = string>(props: AppShellProps<S>): import("react").JSX.Element;
/** The props of `AppBrand`. */
export interface AppBrandProps {
    /** The application's name; its first letter is the mark where none is given. */
    name: string;
    /** Under the name, smaller: an environment, a version. */
    detail?: ReactNode;
    /** The application's mark, beside the name: an icon, a logo. */
    mark?: ReactNode;
}
/**
 * The application's name at the top of the sidebar, beside its mark; the mark alone once the sidebar is folded.
 * The mark is in the accent, as a filled button is: its gradient and grain where it has them.
 */
export declare function AppBrand({ name, detail, mark }: AppBrandProps): import("react").JSX.Element;
/** The props of `SidebarFooterButton`. */
export interface SidebarFooterButtonProps extends Omit<ComponentProps<'button'>, 'children'> {
    /** An icon of lucide-react, as an element: `<LogOut />`. */
    icon: ReactNode;
    label: string;
}
/** An action at the bottom of the sidebar (signing out), its icon alone once the sidebar is folded. */
export declare function SidebarFooterButton({ icon, label, className, ...props }: SidebarFooterButtonProps): import("react").JSX.Element;
