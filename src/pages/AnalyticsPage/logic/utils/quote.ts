import type { EventValue } from '~/api/types'

import { readNumber, readText } from './readProp'

/** `“friends”`, or `an empty query` when there is no text. */
export function quote(text: string | null): string {
  return text === null ? 'an empty query' : `“${text}”`
}

/**
 * The show an event is about: `“Fargo”` by its `showName`, or `show #42` for
 * events recorded before the name was sent.
 */
export function quoteShow(props: Record<string, EventValue>): string {
  const name = readText(props, 'showName')
  if (name !== null) return `“${name}”`
  const id = readNumber(props, 'showId')
  return id === null ? 'a show' : `show #${id}`
}
