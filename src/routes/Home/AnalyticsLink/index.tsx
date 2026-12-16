import { Link } from 'react-router'

import styles from './AnalyticsLink.module.css'
import { PATHS } from '~/utils/paths'

/**
 * Opens the analytics route. It is a real link, so it also works in a new tab
 * and with the Back button.
 */
export function AnalyticsLink() {
  return (
    <Link to={PATHS.analytics} className={styles.link}>
      Analytics
    </Link>
  )
}
