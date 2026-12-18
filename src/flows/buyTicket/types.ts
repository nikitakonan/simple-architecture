/**
 * What another part of the app hands the flow when it opens it: the
 * navigation's `state` for `PATHS.buyTicket`. Only the entry reads it.
 */
export type BuyTicketStart = {
  show: { id: number; name: string }
}

/** The show a ticket is being bought for. */
export type PurchaseShow = BuyTicketStart['show']

/** One option of a step (a theater, a showtime, a seat), ready to render. */
export type Choice = {
  key: string
  label: string
  detail: string | null
  /** The name screen readers say, when the label alone is too short. */
  accessibleName?: string
  selected: boolean
}
