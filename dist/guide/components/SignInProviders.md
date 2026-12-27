# SignInProviders

Single sign-on beside the form of a password: a button the whole width for each provider, a plain link to the server's address for it, which sends the browser on to the provider.

**You provide** `providers` (`[{ id, label, href, icon, disabled, hint }]`), the form as `children`; `placement` (`before` · `after` the form), `divider` (`or`; `''` for a line without words, `null` for none), `pending` with `onPendingChange` (the id on its way), `variant` (`outline` by default), `label` (`Single sign-on`).

```tsx
<SignInProviders
  providers={[{ id: 'gitea', label: 'Sign in with Gitea', icon: <GitBranch className="size-4" />,
    href: '/api/v1/auth/oidc/gitea/login?next=/w/main' }]}
  pending={pending} onPendingChange={setPending}>
  <Form onSubmit={signIn}>…</Form>
</SignInProviders>
```

- Its address is loaded from the server, never through the router: the server sends the browser on to the provider and takes it back.
- Chosen, its button is busy (a spinner, `aria-busy`) and the others are disabled until the browser has left; back from the browser's history they are as they were. A click with ⌘ or Ctrl, for another tab, marks nothing.
- While a password is sent, give `pending` the form's own id so that every provider waits, and disable the fields while anything is pending.
- A provider that cannot be used now is `disabled`, its `hint` saying why.

## Import

```tsx
import { SignInProviders } from 'ioiti-ui'
```

## Props

### SignInProviders

| Prop | Type | Default | What it does |
|---|---|---|---|
| `providers` | `SignInProvider[]` | required | A button the whole width for each, in this order. Without any, the form alone. |
| `children` | `ReactNode` |  | The form of a password, beside the providers, a line between. |
| `placement` | `before` · `after` | `'before'` | Where the providers stand: before the form, or after it. |
| `divider` | `ReactNode` |  | The words on the line between the providers and the form ("or", in the provider's language, by default); `''` for a line without words, `null` for none. |
| `pending` | `string \| null` |  | The provider the browser is on its way to, by its id: its button busy, the others disabled. Any other id (the form's own, while it is sent) leaves them all disabled; `null`, none. Left to the component when not given: a plain click on one marks it (one with ⌘ or Ctrl, which opens another tab, does not). |
| `onPendingChange` | `(id: string \| null) => void` |  | Told of the provider chosen (its id), so that the form can wait too; and of `null` when the page comes back from the browser's history (Back, from the provider's page) with nothing on its way any more. |
| `label` | `string` |  | The providers' name for a screen reader; the provider's language's by default ("Single sign-on"). |
| `variant` | `default` · `primary` · `secondary` · `outline` · `ghost` · `danger` · `success` · `link` · `gradient` | `'outline'` | The look of their buttons. |
| `className` | `string` |  |  |

## Examples

Each is a file, written as an application would write it.

- **Beside a password** (`../examples/shell/sign-in-providers/beside-a-password.tsx`): A button the whole width for each provider, a line between them and the form. Chosen, it is busy and the others wait, the form too, until the browser has left; here it stays, so Start again puts them back.
- **After the form, one unavailable** (`../examples/shell/sign-in-providers/after-the-form.tsx`): placement="after", the words on the line its own; a provider that cannot be used now is disabled, its hint saying why.
- **Single sign-on alone** (`../examples/shell/sign-in-providers/alone.tsx`): No password at all: the providers alone, in the look asked for (variant).
