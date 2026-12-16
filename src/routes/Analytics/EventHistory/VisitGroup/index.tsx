import styles from './VisitGroup.module.css'
import { EventRow, type HistoryEvent } from '../EventRow'

export type HistoryVisit = {
  id: string
  /** `14 Dec, 18:02–18:15`. */
  when: string
  /** `12 actions · 1 problem`. */
  summary: string
  /** The oldest first. */
  events: HistoryEvent[]
}

type VisitGroupProps = {
  visit: HistoryVisit
}

/** One visit: when it was, then what happened in it, as a timeline. */
export function VisitGroup({ visit }: VisitGroupProps) {
  return (
    <section className={styles.visit} aria-label={`Visit on ${visit.when}`}>
      <header className={styles.header}>
        <h3 className={styles.when}>{visit.when}</h3>
        <span className={styles.summary}>{visit.summary}</span>
      </header>
      <ol className={styles.timeline}>
        {visit.events.map((event) => (
          <EventRow key={event.id} event={event} />
        ))}
      </ol>
    </section>
  )
}
