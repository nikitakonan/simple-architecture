import { useState } from 'react'
import { useNavigate } from 'react-router'

import { fetchAnalyticsUsers, fetchHistory } from '~/api/analytics'
import { useRequest } from '~/hooks/useRequest'
import { formatVisit } from './tasks/formatVisit'
import { groupByVisit } from './tasks/groupByVisit'
import { ANONYMOUS_LABEL, listSubjects } from './tasks/listSubjects'

import { PATHS } from '~/utils/paths'

export function usePresenter() {
  const navigate = useNavigate()
  // A user's email, `null` for the guests, `undefined` before anyone is picked.
  const [selected, setSelected] = useState<string | null>()
  const users = useRequest(['analyticsUsers'], fetchAnalyticsUsers)
  const history = useRequest(
    selected === undefined ? null : ['analyticsHistory', selected],
    (signal) => fetchHistory(selected ?? null, signal),
  )
  const subjects = listSubjects(users.data, selected)

  return {
    usersStatus: users.status,
    anonymous: subjects.anonymous,
    users: subjects.users,
    // Picking the same one again is the same key: its history isn't reloaded.
    select: (email: string | null) => setSelected(email),
    reloadUsers: users.reload,
    historyTitle: selected === undefined ? null : (selected ?? ANONYMOUS_LABEL),
    historyStatus: history.status,
    visits: groupByVisit(history.data?.events ?? []).map(formatVisit),
    reloadHistory: history.reload,
    // New events keep coming: ask for both again.
    refresh: () => {
      users.reload()
      history.reload()
    },
    isRefreshing: users.status === 'loading' || history.status === 'loading',
    goBack: () => navigate(PATHS.home),
  }
}
