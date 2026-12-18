import { useNavigate } from 'react-router'

import * as ticketsApi from '~/flows/buyTicket/api/tickets'
import { usePurchase } from '~/flows/buyTicket/hooks/usePurchase'
import { useRequest } from '~/hooks/useRequest'
import { chooseTheater } from './tasks/chooseTheater'
import { listTheaterChoices } from './tasks/listTheaterChoices'

export function usePresenter() {
  const navigate = useNavigate()
  const { theater } = usePurchase()
  const request = useRequest(['theaters'], ticketsApi.fetchTheaters)
  const theaters = request.data?.items ?? []

  return {
    status: request.status,
    error: request.error,
    retry: request.reload,
    choices: listTheaterChoices(theaters, theater?.id ?? null),
    choose: (index: number) => chooseTheater(theaters[index], navigate),
  }
}
