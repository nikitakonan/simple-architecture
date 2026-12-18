import { Link } from 'react-router'

import { usePresenter } from './logic/usePresenter'
import { TicketCard } from './TicketCard'

import styles from './TicketsTab.module.css'
import { PATHS } from '~/utils/paths'

/** The shows the user has tickets for, soonest first, past ones greyed out. */
export function TicketsTab() {
  const { isLoading, isError, error, reload, tickets } = usePresenter()

  if (isLoading) {
    return (
      <p className={styles.status} role="status">
        Loading your tickets…
      </p>
    )
  }

  if (isError) {
    return (
      <section className={styles.empty} role="alert">
        <p className={styles.lead}>Couldn’t load your tickets.</p>
        <p className={styles.note}>{error}</p>
        <button className={styles.action} type="button" onClick={reload}>
          Try again
        </button>
      </section>
    )
  }

  if (tickets.length === 0) {
    return (
      <section className={styles.empty}>
        <p className={styles.lead}>No upcoming shows here yet.</p>
        <p className={styles.note}>
          The shows you buy tickets for will be listed on this page.
        </p>
        <Link className={styles.action} to={PATHS.home}>
          Back to search
        </Link>
      </section>
    )
  }

  return (
    <ul className={styles.list}>
      {tickets.map((ticket) => (
        <TicketCard
          key={ticket.id}
          showName={ticket.showName}
          showtime={ticket.showtime}
          theaterName={ticket.theaterName}
          address={ticket.address}
          seat={ticket.seat}
          isPast={ticket.isPast}
        />
      ))}
    </ul>
  )
}
