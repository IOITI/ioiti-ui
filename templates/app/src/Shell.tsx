import { LookPicker, SidebarFooterButton, ThemeToggle } from 'ioiti-ui'
import { RouterAppShell } from 'ioiti-ui/react-router'
import { LogOut } from 'lucide-react'
import { useNavigate, useNavigation } from 'react-router'

import { version } from '../package.json'
import { MENU } from './menu'

function SignOut() {
  const navigate = useNavigate()
  return <SidebarFooterButton icon={<LogOut />} label="Sign out" onClick={() => void navigate('/login')} />
}

/** The shell, which shows a thin line along its bar while the next page loads (its code, its data). */
export function Shell() {
  const navigation = useNavigation()
  return (
    <RouterAppShell
      menu={MENU}
      appDetail={`v${version}`}
      sidebarFooter={<SignOut />}
      pending={navigation.state === 'loading'}
      // The top bar ends with the accent and material (each person's own), then the theme.
      topBarEnd={
        <>
          <LookPicker />
          <ThemeToggle />
        </>
      }
      // On a phone, one bar at the foot of the page in place of the top bar: the menu holds the rest of it. What is
      // looked at all day (a NotificationBell) goes in its `end`, a search in its `onSearch`.
      phoneBar
    />
  )
}
