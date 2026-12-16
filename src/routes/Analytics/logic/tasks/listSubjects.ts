import type { AnalyticsUsers } from '~/api/types'

import { describeActivity } from './describeActivity'

/** One entry of the list: a user, or `email: null` for the guests. */
export type SubjectItem = {
  key: string
  email: string | null
  label: string
  detail: string
  isSelected: boolean
}

export const ANONYMOUS_LABEL = 'Anonymous users'

/**
 * The guests' group and the users, ready to show; `selected` is the email
 * picked, `null` for the guests, or `undefined` when nothing is.
 */
export function listSubjects(
  data: AnalyticsUsers | null,
  selected: string | null | undefined,
) {
  if (!data) return { anonymous: null, users: [] }
  const anonymous: SubjectItem = {
    key: 'anonymous',
    email: null,
    label: ANONYMOUS_LABEL,
    detail: describeActivity(data.anonymous),
    isSelected: selected === null,
  }
  const users = data.users.map(
    (user): SubjectItem => ({
      key: `user:${user.email}`,
      email: user.email,
      label: user.email,
      detail: describeActivity(user),
      isSelected: selected === user.email,
    }),
  )
  return { anonymous, users }
}
