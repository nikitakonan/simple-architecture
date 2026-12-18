import { Link, Navigate } from 'react-router'

import { usePresenter } from './logic/usePresenter'
import { TicketCard } from './TicketCard'

import styles from './Tickets.module.css'
import { PATHS } from '~/utils/paths'

/** The shows the user has tickets for, soonest first, past ones greyed out. */
export function Tickets() {
  const { redirect, isLoading, isError, error, reload, tickets } =
    usePresenter()

  if (redirect) {
    return <Navigate to={redirect.to} state={redirect.state} replace />
  }

  return (
    <main className={styles.page}>
      <h1 className={styles.title}>Your tickets</h1>

      {isLoading ? (
        <p className={styles.status} role="status">
          Loading your tickets…
        </p>
      ) : isError ? (
        <section className={styles.empty} role="alert">
          <p className={styles.lead}>Couldn’t load your tickets.</p>
          <p className={styles.note}>{error}</p>
          <button className={styles.back} type="button" onClick={reload}>
            Try again
          </button>
        </section>
      ) : tickets.length === 0 ? (
        <section className={styles.empty}>
          <p className={styles.lead}>No upcoming shows here yet.</p>
          <p className={styles.note}>
            The shows you buy tickets for will be listed on this page.
          </p>
          <Link className={styles.back} to={PATHS.home}>
            Back to search
          </Link>
        </section>
      ) : (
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
      )}
    </main>
  )
}
