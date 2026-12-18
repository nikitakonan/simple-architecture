import type { ReactNode } from 'react'
import { useNavigate } from 'react-router'

import { usePurchase } from '~/flows/buyTicket/hooks/usePurchase'
import { cancelPurchase } from '~/flows/buyTicket/tasks/cancelPurchase'

import { getStepPath, STEPS, type Step } from '~/flows/buyTicket/utils/steps'
import { PATHS } from '~/utils/paths'

export type StepLayoutProps = {
  step: Step
  title: string
  children: ReactNode
}

export function usePresenter({ step }: StepLayoutProps) {
  const navigate = useNavigate()
  const { show } = usePurchase()
  const index = STEPS.indexOf(step)

  return {
    showName: show?.name ?? '',
    progress: `Step ${index + 1} of ${STEPS.length}`,
    position: index + 1,
    count: STEPS.length,
    // The first step goes back to the search, the others to the step before.
    backTo: index > 0 ? getStepPath(STEPS[index - 1]) : PATHS.home,
    cancel: () => cancelPurchase(navigate),
  }
}
