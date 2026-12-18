import styles from './TicketButton.module.css'

type TicketButtonProps = {
  /** The accessible name, with the show's name in it. */
  label: string
  onClick: () => void
}

/** The way into buying a ticket: opens the purchase flow. */
export function TicketButton({ label, onClick }: TicketButtonProps) {
  return (
    <button
      type="button"
      className={styles.button}
      aria-label={label}
      onClick={onClick}
    >
      <svg
        className={styles.icon}
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M3 8a2 2 0 0 0 2-2h14a2 2 0 0 0 2 2v2.5a1.5 1.5 0 0 0 0 3V16a2 2 0 0 0-2 2H5a2 2 0 0 0-2-2v-2.5a1.5 1.5 0 0 0 0-3z" />
        <path d="M14.5 7v1.5M14.5 11.25v1.5M14.5 15.5V17" />
      </svg>
      Buy ticket
    </button>
  )
}
