import { useNavigate } from 'react-router'

import * as ticketsApi from '~/flows/buyTicket/api/tickets'
import { usePurchase } from '~/flows/buyTicket/hooks/usePurchase'
import { useRequest } from '~/hooks/useRequest'
import { chooseSeat } from './tasks/chooseSeat'
import { listSeatChoices } from './tasks/listSeatChoices'

export function usePresenter() {
  const navigate = useNavigate()
  const { theater, showtime, seat } = usePurchase()
  // StepGuard opens this step only after a theater and a time.
  const request = useRequest(
    theater && showtime ? ['seats', theater.id, showtime.id] : null,
    (signal) =>
      ticketsApi.fetchSeats(theater?.id ?? 0, showtime?.id ?? 0, signal),
  )
  const seats = request.data?.items ?? []

  return {
    status: request.status,
    error: request.error,
    retry: request.reload,
    choices: listSeatChoices(seats, seat?.id ?? null),
    choose: (index: number) => chooseSeat(seats[index], navigate),
  }
}
