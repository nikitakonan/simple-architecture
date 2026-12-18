import { Link } from 'react-router'

import { usePresenter } from './logic/usePresenter'

import styles from './UserMenu.module.css'
import { PATHS } from '~/utils/paths'

export function UserMenu() {
  const menu = usePresenter()

  // Nothing until the server says who is signed in, so nothing flickers.
  if (menu.view === 'checking') return null

  if (menu.view === 'guest') {
    return (
      <button type="button" className={styles.signIn} onClick={menu.openLogin}>
        Sign in
      </button>
    )
  }

  return (
    <Link className={styles.email} to={PATHS.profile} title={menu.email}>
      {menu.email}
    </Link>
  )
}
