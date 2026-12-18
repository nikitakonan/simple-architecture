import { useNavigate } from 'react-router'

import * as ticketsApi from '~/flows/buyTicket/api/tickets'
import { usePurchase } from '~/flows/buyTicket/hooks/usePurchase'
import { useRequest } from '~/hooks/useRequest'
import { chooseShowtime } from './tasks/chooseShowtime'
import { listShowtimeChoices } from './tasks/listShowtimeChoices'

export function usePresenter() {
  const navigate = useNavigate()
  const { theater, showtime } = usePurchase()
  // StepGuard opens this step only after a theater, so `null` is a moment.
  const request = useRequest(
    theater ? ['showtimes', theater.id] : null,
    (signal) => ticketsApi.fetchShowtimes(theater?.id ?? 0, signal),
  )
  const showtimes = request.data?.items ?? []

  return {
    theaterName: theater?.name ?? '',
    status: request.status,
    error: request.error,
    retry: request.reload,
    choices: listShowtimeChoices(showtimes, showtime?.id ?? null),
    choose: (index: number) => chooseShowtime(showtimes[index], navigate),
  }
}
