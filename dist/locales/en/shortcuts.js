/** The keyboard shortcuts: ShortcutsDialog, and the shortcuts the package registers itself (the sidebar's ⌘B). */
export const shortcuts = {
    /** "Keyboard shortcuts": ShortcutsDialog's title, where it is given none. */
    title: 'Keyboard shortcuts',
    /** "General": the heading of the shortcuts registered without a group, and of the dialog's own. */
    general: 'General',
    /** "On this page": the heading of the keys of the page's own buttons (`shortcut`), which go with it. */
    onThisPage: 'On this page',
    /** "Navigation": the heading of the shortcuts that move about the application (the sidebar's). */
    navigation: 'Navigation',
    /** "Show the keyboard shortcuts": what the key that opens the dialog does (`?`), in its list. */
    showShortcuts: 'Show the keyboard shortcuts',
    /** "? shows this list again.": under the list, the keys that open it, drawn as key caps where the words put them. */
    showAgain: (keys) => `${keys} shows this list again.`,
    /** "Alt held shows each key beside its button.": under the list, where buttons have a key of their own; the key is drawn. */
    heldShows: (keys) => `${keys} held shows each key beside its button.`,
    /** "Collapse or expand the sidebar": what the sidebar's ⌘B does (the drawer on a phone). */
    toggleSidebar: 'Collapse or expand the sidebar',
};
