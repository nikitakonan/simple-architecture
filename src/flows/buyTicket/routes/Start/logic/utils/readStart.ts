import type { PurchaseShow } from '~/flows/buyTicket/types'

/** The show of a `BuyTicketStart` hand-off, or `null` without a valid one. */
export function readStart(state: unknown): PurchaseShow | null {
  const show =
    typeof state === 'object' && state !== null && 'show' in state
      ? state.show
      : null
  if (typeof show !== 'object' || show === null) return null
  const { id, name } = show as Record<string, unknown>
  return typeof id === 'number' && typeof name === 'string'
    ? { id, name }
    : null
}
