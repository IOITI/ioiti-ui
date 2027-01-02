// The page held still under what is over it (a dialog, a sheet, the bar of a phone open): one hold for all of them, let go
// with the last. Each with its own, one opened from another and closed after it left the page held for good.
let holds = 0;
let before = '';
/** Holds the page still, what opens over it scrolling alone; gives what lets it go. */
export function holdPage() {
    const { style } = document.body;
    if (holds === 0) {
        before = style.overflow;
        style.overflow = 'hidden';
    }
    holds += 1;
    let held = true;
    return () => {
        if (!held)
            return;
        held = false;
        holds -= 1;
        if (holds === 0)
            style.overflow = before;
    };
}
