import { Link } from 'react-router'

import styles from './Tickets.module.css'
import { PATHS } from '~/utils/paths'

/**
 * The upcoming shows the user has tickets for. Empty for now: the list
 * comes in the next step.
 */
export function Tickets() {
  return (
    <main className={styles.page}>
      <h1 className={styles.title}>Your tickets</h1>
      <section className={styles.empty}>
        <p className={styles.lead}>No upcoming shows here yet.</p>
        <p className={styles.note}>
          The shows you buy tickets for will be listed on this page.
        </p>
        <Link className={styles.back} to={PATHS.home}>
          Back to search
        </Link>
      </section>
    </main>
  )
}
