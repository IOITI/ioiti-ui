import { jsx as _jsx } from "react/jsx-runtime";
import { Outlet, useLocation, useNavigationType } from 'react-router';
import { AppShell } from '../shell/AppShell.js';
/**
 * AppShell, for the layout route of an application on React Router: the address is the router's, its query and part too, and
 * which visit it is, for Back.
 */
export function RouterAppShell({ children, ...props }) {
    const { pathname, hash, search, key } = useLocation();
    const returned = useNavigationType() === 'POP';
    return (_jsx(AppShell, { ...props, pathname: pathname, hash: hash, search: search, visitKey: key, returned: returned, children: children ?? _jsx(Outlet, {}) }));
}
