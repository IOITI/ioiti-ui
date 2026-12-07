import type { ReactNode } from 'react';
/** The props of `RouterRoot`. */
export interface RouterRootProps {
    /** The pages; the router's child routes (`<Outlet />`) by default. */
    children?: ReactNode;
    /** Classes of the toasts' frame, to move them (above a bar fixed at the bottom of a page: `bottom-20`). */
    toastWrapperClassName?: string;
}
/**
 * The root route of an application on React Router: every link of ioiti-ui goes through the
 * router (opened in another tab with a modifier, as any link), the toasts are shown, and the changes made to the
 * address in one moment by the hooks under it (useAddressParam, useAddressRange, useAddressTable) all land.
 */
export declare function RouterRoot({ children, toastWrapperClassName }: RouterRootProps): import("react").JSX.Element;
