import { OptionList } from '~/flows/buyTicket/components/OptionList'
import { StepLayout } from '~/flows/buyTicket/components/StepLayout'

import { usePresenter } from './logic/usePresenter'

/** Step 1: the theater. */
export function Theater() {
  const step = usePresenter()

  return (
    <StepLayout step="theater" title="Choose a theater">
      <OptionList
        label="Theaters"
        status={step.status}
        error={step.error}
        onRetry={step.retry}
        choices={step.choices}
        onSelect={step.choose}
      />
    </StepLayout>
  )
}
