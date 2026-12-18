import { useNavigate } from 'react-router'

import { getUserMenuView } from './tasks/getUserMenuView'
import { openLogin } from './tasks/openLogin'

import { useSession } from './useSession'

export function usePresenter() {
  const navigate = useNavigate()
  const session = useSession()

  return {
    view: getUserMenuView(session),
    email: session.user?.email ?? '',
    openLogin: () => openLogin(navigate),
  }
}
