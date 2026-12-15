import styles from './AnalyticsLink.module.css'

/**
 * Opens the analytics page: the App follows the `#analytics` in the URL, so
 * it also works in a new tab and with the Back button.
 */
export function AnalyticsLink() {
  return (
    <a href="#analytics" className={styles.link}>
      Analytics
    </a>
  )
}
