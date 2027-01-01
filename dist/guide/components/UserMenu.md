# UserMenu

Who is signed in, at the end of the top bar: their avatar and their name, a role under it, a button that opens the menu of their account, signing out last.

**You provide** `name`, `detail` (a role: "Analyst"), `avatarSrc` (their picture, from the application's own origin; their initials without one); `items` as `DropdownMenu` takes them (links `{ type: 'link', label, href, icon }`, actions); `appearance` for the theme, then a sub-menu of the accent and the material; `onSignOut` (an action) or `signOutHref` (an address the server answers, its page loaded from the server); `signOutLabel` (`Sign out`), `label` (`Account`).

```tsx
<AppShell … topBarEnd={
  <UserMenu name={me.name} detail={me.role} avatarSrc="/api/v1/me/avatar"
    items={[{ type: 'link', label: 'Profile', href: '/profile', icon: <UserRound /> }]}
    appearance signOutHref="/api/v1/auth/logout" />
} />
```

- The name (`foreground`) and the role (`muted-foreground`) show beside the avatar from 640px; below, the avatar alone, the name still the button's for a screen reader.
- Signing out is always last, after a separator.
- With `appearance` it takes the place of `ThemeToggle` and `LookPicker` in the top bar: each person's choice, kept in this browser. It reads the theme's context (`IoitiProvider`); a settings menu of its own takes the same items from `useAppearanceItems()`.

## Accessibility

Its button is named by the person's name, shown or not, and says it opens a menu, named by `label`. The menu is `DropdownMenu`'s: its links and actions, the theme's choices said checked or not, the accent and the material in a sub-menu.

| Key | What it does |
|---|---|
| Enter, Space, ↓ | On its button: opens the menu on its first item |
| ↑ | On its button: opens the menu on its last item (signing out, where there is one) |
| ↓, ↑ | The next item, or the one before; past the last, the first again |
| A letter | The next item whose words start with it |
| Enter, Space | Does what the item does, or follows its link, and closes the menu |
| →, ← | Into the sub-menu of the accent and the material, and back |
| Escape, Tab | Close the menu, the focus back on its button |

## Import

```tsx
import { UserMenu } from 'ioiti-ui'
```

## Props

### UserMenu

| Prop | Type | Default | What it does |
|---|---|---|---|
| `name` | `string` | required | Who is signed in: beside the avatar from 640 px up, and its initials where there is no picture. |
| `detail` | `ReactNode` |  | A second line, under the name: their role ("Analyst"), their team. |
| `avatarSrc` | `string` |  | Their picture, from the application's own origin; their initials without one, or where it fails. |
| `items` | `DropdownMenuItem[]` | `[]` | What the menu offers before signing out, as `DropdownMenu` takes it: a link leads somewhere through the application's link (a profile, the settings), an action does something. |
| `appearance` | `boolean` | `false` | The look of the interface in the menu, after the items: the theme (system, light, dark), then a sub-menu of the accent and the material (`useAppearanceItems`), each person's own, kept in this browser. In place of `ThemeToggle` and `LookPicker` in the top bar. |
| `onSignOut` | `() => void` |  | Signs out in code (a request, then the sign-in page): an action, the menu's last item. |
| `signOutHref` | `string` |  | Signs out at an address the server answers (`/api/v1/auth/logout`): a link, the menu's last item, its page loaded from the server, so that nothing of the session stays in the page. In place of `onSignOut`. |
| `signOutLabel` | `string` |  | The words of the last item; the provider's language's by default ("Sign out"). |
| `label` | `string` |  | The menu's name for a screen reader; the provider's language's by default ("Account"). Its button is named by what it shows: the name and the detail. |
| `className` | `string` |  |  |

## Examples

Each is a file, written as an application would write it.

- **In the top bar** (`../examples/top-bar/user-menu/in-the-top-bar.tsx`): Who is signed in, their initials where there is no picture, a role under their name; the menu of their account: links, the look of the interface (appearance), signing out last. Below 640 px, the avatar alone.
- **A picture, signing out at an address** (`../examples/top-bar/user-menu/picture.tsx`): Their picture from the application’s own origin; signing out at an address the server answers (signOutHref), its page loaded from the server so that nothing of the session stays in the page.
- **Its least** (`../examples/top-bar/user-menu/least.tsx`): A name and a way out: no role, no other item, the last item’s words the application’s own.
