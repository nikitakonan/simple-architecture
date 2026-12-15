import styles from './EventRow.module.css'

export type HistoryEvent = {
  id: string
  title: string
  name: string
  time: string
  page: string | null
  details: string[]
  isProblem: boolean
}

type EventRowProps = {
  event: HistoryEvent
}

/** One event of a history: when, what, on which page, and its details. */
export function EventRow({ event }: EventRowProps) {
  return (
    <li className={`${styles.event} ${event.isProblem ? styles.problem : ''}`}>
      <time className={styles.time}>{event.time}</time>
      <div className={styles.body}>
        <p className={styles.name}>
          {event.title}
          <code className={styles.code}>{event.name}</code>
        </p>
        <ul className={styles.details}>
          {event.page && <li className={styles.page}>on {event.page}</li>}
          {event.details.map((detail) => (
            <li key={detail}>{detail}</li>
          ))}
        </ul>
      </div>
    </li>
  )
}
