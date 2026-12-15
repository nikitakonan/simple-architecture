import type { EventProps, Sentence } from './describeEvent'

import type { AppEvents, SearchSource } from '~/libs/analytics/adapters'
import { formatCount } from '../utils/formatCount'
import { formatDuration } from '../utils/formatDuration'
import { listDetails } from '../utils/listDetails'
import { quote } from '../utils/quote'
import { readLabel, readNumber, readText } from '../utils/readProp'

export type SearchEventName = Extract<
  keyof AppEvents,
  `search_${string}` | `genre_${string}` | 'results_page_changed'
>

const SOURCES: Record<SearchSource, string> = {
  typed: 'typed in',
  suggestion: 'picked from the suggestions',
  restored: 'restored from the link',
}
const GENRE_RESETS: Record<AppEvents['genre_reset']['source'], string> = {
  all_chip: 'with the “All” chip',
  reset_button: 'with the reset button',
}
const PAGE_CONTROLS: Record<
  AppEvents['results_page_changed']['control'],
  string
> = {
  previous: 'with “Previous”',
  next: 'with “Next”',
  number: 'by its number',
}

const count = (props: EventProps, key: string, word: string) => {
  const n = readNumber(props, key)
  return n !== null && formatCount(n, word)
}

const SENTENCES: Record<SearchEventName, (props: EventProps) => Sentence> = {
  search_input_started: () => ({
    text: 'Started typing a search',
    details: [],
  }),
  search_performed: (props) => {
    const durationMs = readNumber(props, 'durationMs')
    return {
      text: `Searched for ${quote(readText(props, 'query'))}`,
      details: listDetails(
        count(props, 'resultCount', 'result'),
        readLabel(props, 'source', SOURCES),
        durationMs !== null && `loaded in ${formatDuration(durationMs)}`,
      ),
    }
  },
  search_failed: (props) => ({
    text: `The search for ${quote(readText(props, 'query'))} failed`,
    details: listDetails(readText(props, 'error')),
  }),
  search_retried: (props) => ({
    text: `Tried the search for ${quote(readText(props, 'query'))} again`,
    details: [],
  }),
  search_cleared: () => ({ text: 'Cleared the search', details: [] }),
  genre_selected: (props) => ({
    text: `Filtered the results by ${quote(readText(props, 'genre'))}`,
    details: listDetails(count(props, 'matchCount', 'show')),
  }),
  genre_reset: (props) => ({
    text: 'Removed the genre filter',
    details: listDetails(readLabel(props, 'source', GENRE_RESETS)),
  }),
  results_page_changed: (props) => {
    const from = readNumber(props, 'from')
    const to = readNumber(props, 'to')
    return {
      text:
        to === null
          ? 'Went to another page of the results'
          : `Went to page ${to} of the results`,
      details: listDetails(
        from !== null && `from page ${from}`,
        readLabel(props, 'control', PAGE_CONTROLS),
      ),
    }
  },
}

/** Searching, filtering and paging, in words; `null` for other events. */
export function describeSearchEvent(
  name: string,
  props: EventProps,
): Sentence | null {
  return Object.hasOwn(SENTENCES, name)
    ? SENTENCES[name as SearchEventName](props)
    : null
}
