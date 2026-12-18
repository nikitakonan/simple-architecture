import type { EventValue } from '~/api/types'

import { type AppEventName, describeAppEvent } from './describeAppEvent'
import { type AuthEventName, describeAuthEvent } from './describeAuthEvent'
import {
  describeFavoriteEvent,
  type FavoriteEventName,
} from './describeFavoriteEvent'
import {
  describeSearchEvent,
  type SearchEventName,
} from './describeSearchEvent'
import {
  describeTicketEvent,
  type TicketEventName,
} from './describeTicketEvent'

import type { AppEvents } from '~/libs/analytics/adapters'
import { listDetails } from '../utils/listDetails'

export type EventProps = Record<string, EventValue>

/** What someone did, as a sentence, and its details as short phrases. */
export type Sentence = { text: string; details: string[] }

/** What part of the app an event is about, to tell them apart at a glance. */
export type EventKind =
  | 'search'
  | 'favorites'
  | 'tickets'
  | 'auth'
  | 'app'
  | 'other'

export type EventDescription = Sentence & {
  kind: EventKind
  /** Seen on every visit and not a choice of the user: shown quietly. */
  isMinor: boolean
}

// Fails to compile when an event of the app has no sentence yet.
const UNDESCRIBED: Record<
  Exclude<
    keyof AppEvents,
    | SearchEventName
    | FavoriteEventName
    | TicketEventName
    | AuthEventName
    | AppEventName
  >,
  never
> = {}
void UNDESCRIBED

const MINOR = new Set(['page_viewed', 'page_left', 'search_input_started'])

const DESCRIBERS: [
  EventKind,
  (name: string, props: EventProps) => Sentence | null,
][] = [
  ['search', describeSearchEvent],
  ['favorites', describeFavoriteEvent],
  ['tickets', describeTicketEvent],
  ['auth', describeAuthEvent],
  ['app', describeAppEvent],
]

/** `search_failed` reads as `Search failed`, with its details as they are. */
function describeUnknown(name: string, props: EventProps): Sentence {
  const title = name.replaceAll('_', ' ')
  return {
    text: title.charAt(0).toUpperCase() + title.slice(1),
    details: listDetails(
      ...Object.entries(props).map(
        ([key, value]) => `${key}: ${value === '' ? '—' : String(value)}`,
      ),
    ),
  }
}

/**
 * What an event means for a person reading the history. An event this build
 * doesn't know, from an older or newer one, is shown by its name and details.
 */
export function describeEvent(
  name: string,
  props: EventProps,
): EventDescription {
  const isMinor = MINOR.has(name)
  for (const [kind, describe] of DESCRIBERS) {
    const sentence = describe(name, props)
    if (sentence) return { ...sentence, kind, isMinor }
  }
  return { ...describeUnknown(name, props), kind: 'other', isMinor }
}
