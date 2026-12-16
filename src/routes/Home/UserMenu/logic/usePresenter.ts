import { useState } from 'react'
import { useNavigate } from 'react-router'

import * as authApi from '~/api/auth'
import { getUserMenuView } from './tasks/getUserMenuView'
import { logOut } from './tasks/logOut'
import { openLogin } from './tasks/openLogin'

import { useSession } from './useSession'

export function usePresenter() {
  const navigate = useNavigate()
  const session = useSession()
  const [isLoggingOut, setIsLoggingOut] = useState(false)

  return {
    view: getUserMenuView(session),
    email: session.user?.email ?? '',
    isLoggingOut,
    openLogin: () => openLogin(navigate),
    logOut: async () => {
      setIsLoggingOut(true)
      await logOut(authApi)
      setIsLoggingOut(false)
    },
  }
}
