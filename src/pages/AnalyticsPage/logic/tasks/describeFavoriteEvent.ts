import type { EventProps, Sentence } from './describeEvent'

import type { AppEvents, FavoriteSource } from '~/libs/analytics/adapters'
import { formatCount } from '../utils/formatCount'
import { listDetails } from '../utils/listDetails'
import { quoteShow } from '../utils/quote'
import { readLabel, readNumber, readText } from '../utils/readProp'

export type FavoriteEventName = Extract<
  keyof AppEvents,
  `favorite${string}` | 'show_opened'
>

const SOURCES: Record<FavoriteSource, string> = {
  card: 'from the show card',
  panel: 'from the favorites list',
}
const CLOSE_METHODS: Record<AppEvents['favorites_closed']['method'], string> = {
  button: 'with its button',
  escape: 'with Escape',
  outside_click: 'by clicking outside',
}

const SENTENCES: Record<FavoriteEventName, (props: EventProps) => Sentence> = {
  show_opened: (props) => {
    const position = readNumber(props, 'position')
    return {
      text: `Opened ${quoteShow(props)} on TVmaze`,
      details: listDetails(position !== null && `#${position} in the results`),
    }
  },
  favorite_added: (props) => ({
    text: `Added ${quoteShow(props)} to favorites`,
    details: listDetails(readLabel(props, 'source', SOURCES)),
  }),
  favorite_removed: (props) => ({
    text: `Removed ${quoteShow(props)} from favorites`,
    details: listDetails(readLabel(props, 'source', SOURCES)),
  }),
  favorite_failed: (props) => ({
    text:
      readText(props, 'action') === 'remove'
        ? `Couldn’t remove ${quoteShow(props)} from favorites`
        : `Couldn’t add ${quoteShow(props)} to favorites`,
    details: [],
  }),
  favorites_opened: (props) => {
    const count = readNumber(props, 'count')
    return {
      text: 'Opened the favorites list',
      details: listDetails(count !== null && formatCount(count, 'show')),
    }
  },
  favorites_closed: (props) => ({
    text: 'Closed the favorites list',
    details: listDetails(readLabel(props, 'method', CLOSE_METHODS)),
  }),
}

/** Opening shows and changing favorites, in words; `null` for other events. */
export function describeFavoriteEvent(
  name: string,
  props: EventProps,
): Sentence | null {
  return Object.hasOwn(SENTENCES, name)
    ? SENTENCES[name as FavoriteEventName](props)
    : null
}
