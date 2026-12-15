import { type HistoryVisit, VisitGroup } from './VisitGroup'

import styles from './EventHistory.module.css'

type EventHistoryProps = {
  /** Whose history it is, or `null` before anyone is picked. */
  title: string | null
  status: 'idle' | 'loading' | 'success' | 'error'
  /** The latest visit first; inside one, the oldest event first. */
  visits: HistoryVisit[]
  onRetry: () => void
}

/** What one user, or the guests, did, visit by visit. */
export function EventHistory({
  title,
  status,
  visits,
  onRetry,
}: EventHistoryProps) {
  if (title === null) {
    return (
      <section className={`${styles.panel} ${styles.empty}`}>
        <p>Pick a user, or the anonymous users, to see what they did.</p>
      </section>
    )
  }

  return (
    <section className={styles.panel} aria-label={`History of ${title}`}>
      <h2 className={styles.title}>{title}</h2>
      {status === 'loading' && visits.length === 0 && (
        <p className={styles.note}>Loading the history…</p>
      )}
      {status === 'error' && (
        <div role="alert" className={styles.error}>
          <p>Couldn’t load the history.</p>
          <button type="button" className={styles.retry} onClick={onRetry}>
            Try again
          </button>
        </div>
      )}
      {status === 'success' && visits.length === 0 && (
        <p className={styles.note}>No events yet.</p>
      )}

      <div className={styles.visits} aria-busy={status === 'loading'}>
        {visits.map((visit) => (
          <VisitGroup key={visit.id} visit={visit} />
        ))}
      </div>
    </section>
  )
}
