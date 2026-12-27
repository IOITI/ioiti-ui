// What the hand holds moves, and the words around it are left alone. Safari starts to select words from a press where none can be
// selected (`user-select: none`), as soon as the hand is out of what it holds, or quicker than it; then a press on what is
// selected drags it as text, which takes the pointer away from what it holds. Internal.
const refuse = (event) => event.preventDefault();
/** Something is taken by hand: until it is let go of, the browser selects none of the page's words, nor drags those selected. */
export function leaveWords() {
    const over = new AbortController();
    const options = { capture: true, signal: over.signal };
    for (const start of ['selectstart', 'dragstart'])
        window.addEventListener(start, refuse, options);
    for (const end of ['pointerup', 'pointercancel'])
        window.addEventListener(end, () => over.abort(), options);
}
