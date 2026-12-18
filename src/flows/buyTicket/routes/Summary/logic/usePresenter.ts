import { useState } from 'react'
import { useNavigate } from 'react-router'

import * as ticketsApi from '~/flows/buyTicket/api/tickets'
import { usePurchase } from '~/flows/buyTicket/hooks/usePurchase'
import { confirmPurchase } from './tasks/confirmPurchase'
import { describeSummary } from './tasks/describeSummary'

export function usePresenter() {
  const navigate = useNavigate()
  const purchase = usePurchase()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const confirm = async () => {
    if (isSubmitting) return
    setIsSubmitting(true)
    setError(null)
    // On success the task opens the tickets, which unmounts this step.
    const failed = await confirmPurchase(ticketsApi, navigate)
    if (failed) {
      setError(failed)
      setIsSubmitting(false)
    }
  }

  return { rows: describeSummary(purchase), isSubmitting, error, confirm }
}
