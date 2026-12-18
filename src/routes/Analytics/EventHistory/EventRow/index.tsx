import styles from './EventRow.module.css'

export type HistoryEvent = {
  id: string
  /** What the user did, like `Added “Fargo” to favorites`. */
  text: string
  /** The technical name, like `favorite_added`. */
  name: string
  time: string
  details: string[]
  kind: 'search' | 'favorites' | 'tickets' | 'auth' | 'app' | 'other'
  /** Page views and the like: shown quietly. */
  isMinor: boolean
  isProblem: boolean
}

type EventRowProps = {
  event: HistoryEvent
}

/** One event of a visit's timeline: when, what, and its details. */
export function EventRow({ event }: EventRowProps) {
  // A minor event keeps its details on its one line.
  const text = event.isMinor
    ? [event.text, ...event.details].join(' · ')
    : event.text
  const classes = [
    styles.event,
    styles[event.kind],
    event.isMinor && styles.minor,
    event.isProblem && styles.problem,
  ]

  return (
    <li className={classes.filter(Boolean).join(' ')}>
      <span className={styles.dot} aria-hidden="true" />
      <time className={styles.time}>{event.time}</time>
      <div className={styles.body}>
        <div className={styles.line}>
          <p className={styles.text}>{text}</p>
          <code className={styles.code} aria-hidden="true">
            {event.name}
          </code>
        </div>
        {!event.isMinor && event.details.length > 0 && (
          <ul className={styles.details}>
            {event.details.map((detail) => (
              <li key={detail}>{detail}</li>
            ))}
          </ul>
        )}
      </div>
    </li>
  )
}
