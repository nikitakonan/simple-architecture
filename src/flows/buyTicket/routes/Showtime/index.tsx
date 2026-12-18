import { OptionList } from '~/flows/buyTicket/components/OptionList'
import { StepLayout } from '~/flows/buyTicket/components/StepLayout'

import { usePresenter } from './logic/usePresenter'

/** Step 2: the time of the session. */
export function Showtime() {
  const step = usePresenter()

  return (
    <StepLayout step="showtime" title={`Choose a time at ${step.theaterName}`}>
      <OptionList
        label="Showtimes"
        status={step.status}
        error={step.error}
        onRetry={step.retry}
        choices={step.choices}
        onSelect={step.choose}
      />
    </StepLayout>
  )
}
