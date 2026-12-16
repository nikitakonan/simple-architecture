import { Navigate, Route, Routes as RouterRoutes } from 'react-router'

import { Analytics } from '~/routes/Analytics'
import { Home } from '~/routes/Home'
import { Login } from '~/routes/Login'
import { PATHS } from '~/utils/paths'

/** Every route of the app; any other path goes back to the search. */
export function Routes() {
  return (
    <RouterRoutes>
      <Route path={PATHS.home} element={<Home />} />
      <Route path={PATHS.login} element={<Login />} />
      <Route path={PATHS.analytics} element={<Analytics />} />
      <Route path="*" element={<Navigate to={PATHS.home} replace />} />
    </RouterRoutes>
  )
}
