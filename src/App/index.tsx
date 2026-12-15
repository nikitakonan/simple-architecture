import { usePresenter } from './logic/usePresenter'

import { AnalyticsPage } from '~/pages/AnalyticsPage'
import { HomePage } from '~/pages/HomePage'
import { LoginPage } from '~/pages/LoginPage'

/** The app shell: checks the session and shows the current page. */
export function App() {
  const { page } = usePresenter()

  if (page === 'login') return <LoginPage />
  if (page === 'analytics') return <AnalyticsPage />
  return <HomePage />
}
