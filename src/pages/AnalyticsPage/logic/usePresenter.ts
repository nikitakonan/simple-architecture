import { useMemo, useState } from 'react'

import { fetchAnalyticsUsers, fetchHistory } from '~/api/analytics'
import { useRequest } from '~/hooks/useRequest'
import { closeAnalytics } from './tasks/closeAnalytics'
import { formatEvent } from './tasks/formatEvent'
import { ANONYMOUS_LABEL, listSubjects } from './tasks/listSubjects'

/** Who is picked: a user's email, or `null` for the guests. */
type Selection = { email: string | null }

export function usePresenter() {
  const [selected, setSelected] = useState<Selection | null>(null)
  const users = useRequest(fetchAnalyticsUsers)
  const loadHistory = useMemo(
    () =>
      selected
        ? (signal: AbortSignal) => fetchHistory(selected.email, signal)
        : null,
    [selected],
  )
  const history = useRequest(loadHistory)
  const subjects = listSubjects(users.data, selected?.email)

  return {
    usersStatus: users.status,
    anonymous: subjects.anonymous,
    users: subjects.users,
    // Picking the same one again keeps its history instead of reloading it.
    select: (email: string | null) =>
      setSelected((prev) => (prev?.email === email ? prev : { email })),
    reloadUsers: users.reload,
    historyTitle: selected ? (selected.email ?? ANONYMOUS_LABEL) : null,
    historyStatus: history.status,
    events: history.data?.events.map(formatEvent) ?? [],
    reloadHistory: history.reload,
    // New events keep coming: ask for both again.
    refresh: () => {
      users.reload()
      history.reload()
    },
    isRefreshing: users.status === 'loading' || history.status === 'loading',
    goBack: closeAnalytics,
  }
}
