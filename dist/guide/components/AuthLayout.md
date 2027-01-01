# AuthLayout

A sign-in page, outside the shell: one card in the middle of the screen, the application's mark above its name, a notice above the form, help at the card's foot, the theme button in its corner.

**You provide** `title` (the application's name), `description` (what signing in asks for), `logo` (its mark, `alt=""`) or `icon` (in the tile, a lock by default), `notice` (an `Alert`: what the last attempt came to), `footer` (help: "Need an account? Ask an administrator."), the form as `children`; `themeToggle` (`true`; `false` for none), `tabTitle` (the heading by default), `className` (`min-h-full` to draw it in a box).

```tsx
<AuthLayout title="My App" logo={<img src="/logo.svg" alt="" className="h-10" />}
  notice={error === 'not-linked' && (
    <Alert tone="warning">
      <AlertTitle>This Gitea account is not linked to an account here</AlertTitle>
      <AlertDescription>Sign in with your password, then link Gitea from your profile.</AlertDescription>
    </Alert>
  )}
  footer="Need an account? Ask an administrator.">
  <SignInProviders providers={providers} pending={pending} onPendingChange={setPending}>
    <Form onSubmit={signIn}>…</Form>
  </SignInProviders>
</AuthLayout>
```

- The card is `surface` at 50% (25% on dark), `border` at 70%, `radius-2xl`, `shadow-elevated`; `glass-card` under glass. A notice gone takes no room.
- The theme can be chosen before signing in: this page is the first one seen. It sits inside `IoitiProvider` (the theme's provider), outside `AppShell`.
- Single sign-on goes in `SignInProviders` around the form; the submit is a full-width primary `Button`.
- A sign-in in steps (a password, then a code) gives `step`, which one it is: the next form comes from its side as the one before goes, and the focus is yours to give to its first field. A notice unfolds over the form.

## Import

```tsx
import { AuthLayout } from 'ioiti-ui'
```

## Props

### AuthLayout

| Prop | Type | Default | What it does |
|---|---|---|---|
| `title` | `string` | required | The heading: the application's name. |
| `description` | `ReactNode` |  | What signing in asks for. |
| `logo` | `ReactNode` |  | The application's mark, above the heading in place of the tile and its icon. The heading names the application: a picture that says the name again says nothing more (`alt=""`). |
| `icon` | `ReactNode` |  | In the tile above the heading: a lock by default. Not drawn with a `logo`. |
| `notice` | `ReactNode` |  | Above the form: what the last attempt came to, or what to do first, as an `Alert` ("This Gitea account is not linked to an account here: sign in with your password, then link it from your profile"). |
| `footer` | `ReactNode` |  | Under the form, apart from it at the foot of the card: help, a way further ("Need an account? Ask an administrator."). |
| `themeToggle` | `boolean` | `true` | The theme can be chosen before signing in: this page is the first one seen. |
| `tabTitle` | `string` |  | The tab's title; the heading by default. |
| `className` | `string` |  | Classes of the page, which fills the window (`min-h-dvh`); drawn in a box of a page (a demo): `min-h-full`. |
| `step` | `number` |  | Which of its steps the form is, where signing in takes several (a password, then a code): the first is 0. Another one comes from its side as the one before it goes, and the card glides to its height. |
| `children` | `ReactNode` | required | The form. |

## Examples

Each is a file, written as an application would write it.

- **A sign-in page** (`../examples/shell/auth-layout/sign-in.tsx`): Outside the shell: one card in the middle, the application’s mark above its name, the form, help at its foot, the theme button in the corner. Drawn here in a box; an application gives it the whole screen.
- **What the last attempt came to** (`../examples/shell/auth-layout/notice.tsx`): A notice above the form (an Alert): a session that ended, an account not linked. Without a logo, a tile with an icon (a lock by default); without the theme button, themeToggle={false}. The sign-in page of this gallery shows the others.
- **A password, then a code** (`../examples/shell/auth-layout/steps.tsx`): Its step says which form it holds: the next one comes from its side as the one before goes, and back the other way.
