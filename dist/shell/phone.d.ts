/** Under `md`, as Tailwind writes it (`max-md:`): where the sidebar is no longer beside the page. */
export declare const PHONE = "(width < 48rem)";
/**
 * Whether the window is a phone's, told again as it changes (a phone turned, a window made wider), where that is *asked*.
 * Never where the browser cannot say (jsdom): a test sees the shell of a wide window unless it says otherwise.
 */
export declare function usePhone(asked: boolean): boolean;
