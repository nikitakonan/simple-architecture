import { TicketButton } from './TicketButton'

import styles from './Actions.module.css'

type ActionsProps = {
  /** The show's page on TVmaze; `null` hides the link. */
  openLink: { href: string; label: string } | null
  onOpen: () => void
  /** The name of the Buy ticket button; `null` hides it. */
  buyTicketLabel: string | null
  onBuyTicket: () => void
}

/** The buttons at the bottom of a card; nothing when it has none. */
export function Actions({
  openLink,
  onOpen,
  buyTicketLabel,
  onBuyTicket,
}: ActionsProps) {
  if (!openLink && !buyTicketLabel) return null

  return (
    <div className={styles.actions}>
      {openLink && (
        <a
          className={styles.open}
          href={openLink.href}
          target="_blank"
          rel="noreferrer"
          aria-label={openLink.label}
          onClick={onOpen}
        >
          Open show
        </a>
      )}
      {buyTicketLabel && (
        <TicketButton label={buyTicketLabel} onClick={onBuyTicket} />
      )}
    </div>
  )
}
