import styles from './SubjectButton.module.css'

type SubjectButtonProps = {
  label: string
  detail: string
  isSelected: boolean
  /** The guests' group gets its own look. */
  isAnonymous?: boolean
  onClick: () => void
}

/** A user, or the guests' group, to pick in the list. */
export function SubjectButton({
  label,
  detail,
  isSelected,
  isAnonymous = false,
  onClick,
}: SubjectButtonProps) {
  return (
    <button
      type="button"
      className={`${styles.button} ${isAnonymous ? styles.anonymous : ''}`}
      aria-pressed={isSelected}
      onClick={onClick}
    >
      <span className={styles.avatar} aria-hidden="true">
        {isAnonymous ? '?' : label.charAt(0).toUpperCase()}
      </span>
      <span className={styles.text}>
        <span className={styles.label}>{label}</span>
        <span className={styles.detail}>{detail}</span>
      </span>
    </button>
  )
}
