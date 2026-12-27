// The bar of a phone (AppShell's `phoneBar`), told to what is drawn in it. There is one thing at the foot of a phone, so
// what a control of the bar opens (the states, the notifications, a live figure) opens in the bar itself, which grows to
// hold it, where it floats beside its button in the top bar. PhoneBarPanel draws it.
import { createContext, useContext, useEffect, useId, useLayoutEffect, useRef } from 'react';
/**
 * The bar a control is drawn in, its menu included; null anywhere else: in the top bar, in the page, in a panel the bar
 * holds, where a control opens beside its own button.
 */
export const PhoneBarContext = createContext(null);
/** Whether a control is drawn in the bar of a phone. */
export const useInPhoneBar = () => useContext(PhoneBarContext) !== null;
/** Opens the bar on a panel while *open*, and gives where to draw it: null outside the bar, and while it holds another. */
export function useHeldPanel(open, panel) {
    const bar = useContext(PhoneBarContext);
    const key = useId();
    const close = useRef(panel.onClose);
    useEffect(() => {
        close.current = panel.onClose;
    });
    const hold = bar?.hold;
    const { label, closeLabel } = panel;
    // Before the page is painted: the panel is there from the first frame the bar grows.
    useLayoutEffect(() => {
        if (!open || !hold)
            return;
        return hold(key, { label, closeLabel, onClose: () => close.current() });
    }, [open, hold, key, label, closeLabel]);
    return bar && bar.held === key ? { body: bar.body, row: bar.row } : null;
}
