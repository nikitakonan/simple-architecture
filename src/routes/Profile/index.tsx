import { Link, Navigate } from 'react-router'

import { FavoritesTab } from './FavoritesTab'
import { usePresenter } from './logic/usePresenter'
import { TicketsTab } from './TicketsTab'

import styles from './Profile.module.css'
import { PATHS, PROFILE_TABS } from '~/utils/paths'

export function Profile() {
  const profile = usePresenter()

  // Nothing until the server says who is signed in, so nothing flickers.
  if (profile.isChecking) return null
  if (profile.redirect) {
    return (
      <Navigate
        to={profile.redirect.to}
        state={profile.redirect.state}
        replace
      />
    )
  }

  const tab = profile.tab ?? 'tickets'

  return (
    <main className={styles.page}>
      <div className={styles.topbar}>
        <Link className={styles.back} to={PATHS.home}>
          ← Back to search
        </Link>
        <button
          type="button"
          className={styles.logOut}
          disabled={profile.isLoggingOut}
          onClick={profile.logOut}
        >
          {profile.isLoggingOut ? 'Logging out…' : 'Log out'}
        </button>
      </div>

      <header className={styles.heading}>
        <h1 className={styles.title}>Your profile</h1>
        <p className={styles.email}>{profile.email}</p>
      </header>

      <nav className={styles.tabs} aria-label="Profile sections">
        <Link
          className={styles.tab}
          data-active={tab === 'tickets'}
          aria-current={tab === 'tickets' ? 'page' : undefined}
          to={PROFILE_TABS.tickets}
        >
          Tickets
        </Link>
        <Link
          className={styles.tab}
          data-active={tab === 'favorites'}
          aria-current={tab === 'favorites' ? 'page' : undefined}
          to={PROFILE_TABS.favorites}
        >
          Favorites{' '}
          {profile.favoritesCount > 0 && (
            <span className={styles.count}>{profile.favoritesCount}</span>
          )}
        </Link>
      </nav>

      {tab === 'tickets' ? <TicketsTab /> : <FavoritesTab />}
    </main>
  )
}
