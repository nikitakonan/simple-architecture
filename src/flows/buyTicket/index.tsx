import { Navigate, Route, Routes } from 'react-router'

import { Waiting } from './components/Waiting'

import { usePresenter } from './logic/usePresenter'
import { Seat } from './routes/Seat'
import { Showtime } from './routes/Showtime'
import { Start } from './routes/Start'
import { Summary } from './routes/Summary'
import { Theater } from './routes/Theater'
import { StepGuard } from './StepGuard'

import { PATHS } from '~/utils/paths'

export type { BuyTicketStart } from './types'

/**
 * The ticket purchase flow, mounted at `PATHS.buyTicket/*`. It owns its
 * steps: the app knows only this component and the `BuyTicketStart` it is
 * opened with (`navigate(PATHS.buyTicket, { state })`).
 */
export function BuyTicketFlow() {
  const { access } = usePresenter()

  if (access === 'waiting') return <Waiting />
  if (access === 'closed') return <Navigate to={PATHS.home} replace />

  return (
    <Routes>
      <Route index element={<Start />} />
      <Route element={<StepGuard />}>
        <Route path="theater" element={<Theater />} />
        <Route path="showtime" element={<Showtime />} />
        <Route path="seat" element={<Seat />} />
        <Route path="summary" element={<Summary />} />
      </Route>
      <Route path="*" element={<Navigate to={PATHS.buyTicket} replace />} />
    </Routes>
  )
}
