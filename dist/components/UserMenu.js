import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { ChevronDown, LogOut } from 'lucide-react';
import { CHEVRON, PRESSABLE } from '../lib/recipes.js';
import { cn } from '../lib/utils.js';
import { useAppearanceItems } from './appearance.js';
import { Avatar } from './Avatar.js';
import { DropdownMenu } from './DropdownMenu.js';
import { useMessages } from './locale-context.js';
/**
 * Who is signed in, at the end of the top bar (AppShell's `topBarEnd`): their avatar and their name, the avatar
 * alone on a narrow screen, a button that opens the menu of their account, signing out last; with
 * `appearance`, the theme, the accent and the material before it. The menu is `DropdownMenu`'s: the arrows
 * move, a letter jumps, Escape closes, Tab leaves.
 */
export function UserMenu({ name, detail, avatarSrc, items = [], appearance = false, onSignOut, signOutHref, signOutLabel: givenSignOutLabel, label: givenLabel, className, }) {
    // Its words in the provider's language, those given over them.
    const words = useMessages().shell;
    const signOutLabel = givenSignOutLabel ?? words.signOut;
    const label = givenLabel ?? words.account;
    const signOut = signOutHref
        ? { type: 'link', label: signOutLabel, icon: _jsx(LogOut, {}), href: signOutHref, reloadDocument: true }
        : onSignOut
            ? { label: signOutLabel, icon: _jsx(LogOut, {}), onSelect: onSignOut }
            : null;
    const look = useAppearanceItems();
    const given = appearance ? (items.length > 0 ? [...items, { type: 'separator' }, ...look] : look) : items;
    const menu = signOut === null ? given : given.length > 0 ? [...given, { type: 'separator' }, signOut] : [signOut];
    return (_jsx(DropdownMenu, { label: label, align: "end", items: menu, trigger: _jsxs("button", { type: "button", className: cn(
            // The top bar's buttons' hover and press (IconButton's), held as pressed while its menu is open.
            PRESSABLE, 'group/user relative flex h-9 shrink-0 items-center gap-2 rounded-lg p-0.5 text-left transition-[background-color,scale] hover:bg-surface-hover focus-ring aria-expanded:bg-surface-hover sm:pr-2', className), children: [_jsx("span", { "aria-hidden": true, className: "flex", children: _jsx(Avatar, { name: name, src: avatarSrc }) }), _jsxs("span", { className: "sr-only leading-tight sm:not-sr-only sm:flex sm:min-w-0 sm:max-w-40 sm:flex-col", children: [_jsx("span", { className: "block truncate text-sm font-medium text-foreground", children: name }), detail && (_jsxs(_Fragment, { children: [_jsx("span", { className: "sr-only", children: "," }), ' ', _jsx("span", { className: "block truncate text-xs text-muted-foreground", children: detail })] }))] }), _jsx(ChevronDown, { "aria-hidden": true, className: cn('hidden size-3.5 shrink-0 text-muted-foreground group-aria-expanded/user:rotate-180 sm:block', CHEVRON) })] }) }));
}
