import { OptionList } from '~/flows/buyTicket/components/OptionList'
import { StepLayout } from '~/flows/buyTicket/components/StepLayout'

import { usePresenter } from './logic/usePresenter'

/** Step 3: the seat. */
export function Seat() {
  const step = usePresenter()

  return (
    <StepLayout step="seat" title="Choose a seat">
      <OptionList
        label="Seats"
        layout="grid"
        status={step.status}
        error={step.error}
        onRetry={step.retry}
        choices={step.choices}
        onSelect={step.choose}
      />
    </StepLayout>
  )
}
