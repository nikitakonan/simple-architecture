import styles from './TicketCard.module.css'

type TicketCardProps = {
  showName: string
  showtime: string
  theaterName: string
  address: string
  seat: string
  isPast: boolean
}

/** One ticket: the show, where and when, and the seat. */
export function TicketCard(props: TicketCardProps) {
  const { showName, showtime, theaterName, address, seat, isPast } = props
  const className = isPast ? `${styles.card} ${styles.past}` : styles.card

  return (
    <li className={className}>
      <div className={styles.heading}>
        <h2 className={styles.name}>{showName}</h2>
        {isPast && <span className={styles.pastLabel}>Past</span>}
      </div>
      <p className={styles.time}>{showtime}</p>
      <p className={styles.meta}>{`${theaterName} · Seat ${seat}`}</p>
      <p className={styles.address}>{address}</p>
    </li>
  )
}
