import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router'

import * as authApi from '~/api/auth'
import { useLoadFavorites } from '~/hooks/useLoadFavorites'
import { useSignedInEmail } from '~/hooks/useSignedInEmail'
import { getProfileRedirect } from './tasks/getProfileRedirect'
import { getProfileTab, type ProfileTab } from './tasks/getProfileTab'
import { logOut } from './tasks/logOut'

import { useFavoritesCount } from './useFavoritesCount'
import { useSessionChecking } from './useSessionChecking'

import { track } from '~/libs/analytics/adapters'
import { PATHS } from '~/utils/paths'

export function usePresenter() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const email = useSignedInEmail()
  const isChecking = useSessionChecking()
  const favoritesCount = useFavoritesCount()
  const [isLoggingOut, setIsLoggingOut] = useState(false)

  // Load the favorites so the Favorites tab is right on a direct visit too.
  useLoadFavorites(email)

  const tab = getProfileTab(pathname)

  // The page_viewed event covers the first tab; track later switches.
  const lastTab = useRef<ProfileTab | null>(null)
  useEffect(() => {
    if (tab !== null && tab !== lastTab.current) {
      if (lastTab.current !== null) track('profile_tab_changed', { tab })
      lastTab.current = tab
    }
  }, [tab])

  return {
    isChecking,
    redirect: getProfileRedirect({
      isChecking,
      isSignedIn: email !== null,
      tab,
    }),
    email: email ?? '',
    tab,
    favoritesCount,
    isLoggingOut,
    logOut: async () => {
      setIsLoggingOut(true)
      const done = await logOut(authApi)
      setIsLoggingOut(false)
      if (done) navigate(PATHS.home, { replace: true })
    },
  }
}
