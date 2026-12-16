import type { EventProps, Sentence } from './describeEvent'

import type { AppEvents } from '~/libs/analytics/adapters'
import { listDetails } from '../utils/listDetails'
import { readLabel } from '../utils/readProp'

export type AuthEventName = Extract<
  keyof AppEvents,
  `login_${string}` | 'logged_out'
>

const FAILURES: Record<AppEvents['login_failed']['reason'], string> = {
  empty: 'no email was entered',
  invalid_email: 'the email wasn’t valid',
  request_failed: 'the server didn’t answer',
}

const SENTENCES: Record<AuthEventName, (props: EventProps) => Sentence> = {
  login_opened: () => ({ text: 'Clicked “Sign in”', details: [] }),
  login_abandoned: () => ({
    text: 'Went back to the search without signing in',
    details: [],
  }),
  login_succeeded: () => ({ text: 'Signed in', details: [] }),
  login_failed: (props) => ({
    text: 'Couldn’t sign in',
    details: listDetails(readLabel(props, 'reason', FAILURES)),
  }),
  logged_out: () => ({ text: 'Logged out', details: [] }),
}

/** Signing in and out, in words; `null` for other events. */
export function describeAuthEvent(
  name: string,
  props: EventProps,
): Sentence | null {
  return Object.hasOwn(SENTENCES, name)
    ? SENTENCES[name as AuthEventName](props)
    : null
}
