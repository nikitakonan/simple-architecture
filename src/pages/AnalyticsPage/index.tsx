import { EventHistory } from './EventHistory'
import { usePresenter } from './logic/usePresenter'
import { UserList } from './UserList'

import styles from './AnalyticsPage.module.css'

/** Who used the app and what they did, from the events the API keeps. */
export function AnalyticsPage() {
  const page = usePresenter()

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Analytics</h1>
          <p className={styles.lead}>
            Who used the app and what they did, from the latest 1000 events the
            server keeps.
          </p>
        </div>
        <div className={styles.actions}>
          <button
            type="button"
            className={styles.refresh}
            disabled={page.isRefreshing}
            onClick={page.refresh}
          >
            {page.isRefreshing ? 'Refreshing…' : 'Refresh'}
          </button>
          <button type="button" className={styles.back} onClick={page.goBack}>
            Back to search
          </button>
        </div>
      </header>
      <main className={styles.layout}>
        <UserList
          status={page.usersStatus}
          anonymous={page.anonymous}
          users={page.users}
          onSelect={page.select}
          onRetry={page.reloadUsers}
        />
        <EventHistory
          title={page.historyTitle}
          status={page.historyStatus}
          events={page.events}
          onRetry={page.reloadHistory}
        />
      </main>
    </div>
  )
}
