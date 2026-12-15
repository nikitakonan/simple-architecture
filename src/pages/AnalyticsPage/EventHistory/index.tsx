import { EventRow, type HistoryEvent } from './EventRow'

import styles from './EventHistory.module.css'

type EventHistoryProps = {
  /** Whose history it is, or `null` before anyone is picked. */
  title: string | null
  status: 'idle' | 'loading' | 'success' | 'error'
  events: HistoryEvent[]
  onRetry: () => void
}

/** What one user, or the guests, did: the newest first. */
export function EventHistory({
  title,
  status,
  events,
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
      {status === 'loading' && events.length === 0 && (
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
      {status === 'success' && events.length === 0 && (
        <p className={styles.note}>No events yet.</p>
      )}

      <ol className={styles.list} aria-busy={status === 'loading'}>
        {events.map((event) => (
          <EventRow key={event.id} event={event} />
        ))}
      </ol>
    </section>
  )
}
