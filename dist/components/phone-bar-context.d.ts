/** What the bar holds, once grown. */
export interface HeldPanel {
    /** Its name for a screen reader, the bar's own while it holds it. */
    label: string;
    /** The name of its close button. */
    closeLabel: string;
    /** Asked to close: by Escape, its close button, a press on the page, a swipe down, another page. */
    onClose: () => void;
}
/** The bar, to what opens in it. */
export interface PhoneBarPlace {
    /** Opens the bar on a panel, in place of the one it held, which is asked to close; gives what lets it go. */
    hold: (key: string, panel: HeldPanel) => () => void;
    /** Whose panel it is drawn holding: kept while it closes. */
    held: string | null;
    /** Where that panel is drawn, and its title, in the bar's own row. */
    body: HTMLElement | null;
    row: HTMLElement | null;
}
/**
 * The bar a control is drawn in, its menu included; null anywhere else: in the top bar, in the page, in a panel the bar
 * holds, where a control opens beside its own button.
 */
export declare const PhoneBarContext: import("react").Context<PhoneBarPlace | null>;
/** Whether a control is drawn in the bar of a phone. */
export declare const useInPhoneBar: () => boolean;
/** Opens the bar on a panel while *open*, and gives where to draw it: null outside the bar, and while it holds another. */
export declare function useHeldPanel(open: boolean, panel: HeldPanel): Pick<PhoneBarPlace, 'body' | 'row'> | null;
