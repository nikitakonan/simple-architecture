import styles from './Waiting.module.css'

/** Shown while the flow checks whether it may open (flags, session). */
export function Waiting() {
  return (
    <p className={styles.waiting} role="status">
      Loading…
    </p>
  )
}
