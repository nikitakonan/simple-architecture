import { useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router'

import { startPurchase } from '~/flows/buyTicket/tasks/startPurchase'

import { readStart } from './utils/readStart'

/** Takes the show handed to the flow and opens the first step. */
export function usePresenter(): void {
  const navigate = useNavigate()
  const { state } = useLocation()

  useEffect(() => {
    startPurchase(readStart(state), navigate)
  }, [state, navigate])
}
