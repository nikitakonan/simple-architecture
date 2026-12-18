import type { EventProps, Sentence } from './describeEvent'

import type { AppEvents } from '~/libs/analytics/adapters'
import type { Page } from '~/utils/paths'
import { formatDuration } from '../utils/formatDuration'
import { listDetails } from '../utils/listDetails'
import { readLabel, readNumber, readText } from '../utils/readProp'

export type AppEventName = Extract<
  keyof AppEvents,
  `page_${string}` | 'exception_thrown' | 'profile_tab_changed'
>

const PAGES: Record<Page, string> = {
  home: 'the search page',
  login: 'the sign-in page',
  analytics: 'the analytics page',
  buyTicket: 'the ticket purchase',
  tickets: 'the tickets page',
  profile: 'the profile page',
}
const ERROR_KINDS: Record<AppEvents['exception_thrown']['kind'], string> = {
  error: 'The app hit an error',
  unhandled_rejection: 'A request or promise failed unhandled',
}
const PROFILE_TABS: Record<AppEvents['profile_tab_changed']['tab'], string> = {
  tickets: 'the tickets tab',
  favorites: 'the favorites tab',
}

const page = (props: EventProps) => readLabel(props, 'page', PAGES) ?? 'a page'

/** `google.com` from a referrer URL, or the referrer as it is. */
function siteOf(referrer: string): string {
  try {
    return new URL(referrer).host || referrer
  } catch {
    return referrer
  }
}

const SENTENCES: Record<AppEventName, (props: EventProps) => Sentence> = {
  page_viewed: (props) => {
    const referrer = readText(props, 'referrer')
    return {
      text: `Opened ${page(props)}`,
      details: listDetails(
        referrer !== null && `came from ${siteOf(referrer)}`,
      ),
    }
  },
  page_left: (props) => {
    const durationMs = readNumber(props, 'durationMs')
    return {
      text: `Left ${page(props)}`,
      details: listDetails(
        durationMs !== null && `after ${formatDuration(durationMs)}`,
      ),
    }
  },
  exception_thrown: (props) => ({
    // The stack is long and only useful with the source maps: not shown.
    text: readLabel(props, 'kind', ERROR_KINDS) ?? ERROR_KINDS.error,
    details: listDetails(readText(props, 'message')),
  }),
  profile_tab_changed: (props) => ({
    text: `Opened ${readLabel(props, 'tab', PROFILE_TABS) ?? 'a profile tab'}`,
    details: [],
  }),
}

/** Pages seen and errors of the app, in words; `null` for other events. */
export function describeAppEvent(
  name: string,
  props: EventProps,
): Sentence | null {
  return Object.hasOwn(SENTENCES, name)
    ? SENTENCES[name as AppEventName](props)
    : null
}
