import { track } from '~/libs/analytics/adapters'

export type QueryInput = {
  /** The text before this change. */
  previous: string
  /** The text at the last pause in typing. */
  settled: string
  next: string
}

/**
 * Records that the user started typing or emptied the search field. Only the
 * first key after a pause counts, and spaces around the text don't.
 */
export function trackQueryInput({ previous, settled, next }: QueryInput): void {
  const before = previous.trim()
  const after = next.trim()
  if (before === after) return

  if (after === '') track('search_cleared')
  else if (before === settled.trim()) track('search_input_started')
}
