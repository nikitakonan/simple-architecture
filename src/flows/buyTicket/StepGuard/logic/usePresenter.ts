import { useLocation } from 'react-router'

import { usePurchase } from '~/flows/buyTicket/hooks/usePurchase'
import { checkStepAccess } from '~/flows/buyTicket/tasks/checkStepAccess'
import { useSignedInEmail } from '~/hooks/useSignedInEmail'

import { useSessionChecking } from './useSessionChecking'

import { findStep } from '~/flows/buyTicket/utils/steps'

export function usePresenter() {
  const step = findStep(useLocation().pathname)
  const purchase = usePurchase()
  const isSignedIn = useSignedInEmail() !== null
  // Only a known guest is sent to sign in, not someone still being checked.
  const isChecking = useSessionChecking()

  return {
    isWaiting: isChecking,
    redirect:
      isChecking || !step ? null : checkStepAccess(step, purchase, isSignedIn),
  }
}
