import { fetchTickets } from '~/api/tickets'
import { useRequest } from '~/hooks/useRequest'
import { useSignedInEmail } from '~/hooks/useSignedInEmail'
import { checkTicketsAccess } from './tasks/checkTicketsAccess'
import { describeTickets } from './tasks/describeTickets'

import { useSessionChecking } from './useSessionChecking'

export function usePresenter() {
  const email = useSignedInEmail()
  const isChecking = useSessionChecking()

  // Only a known guest is sent away, not someone still being checked.
  const redirect = isChecking ? null : checkTicketsAccess(email !== null)

  const request = useRequest(
    isChecking || email === null ? null : ['tickets', email],
    (signal) => fetchTickets(signal),
  )

  const isLoading =
    isChecking ||
    (email !== null &&
      (request.status === 'idle' || request.status === 'loading'))

  return {
    redirect,
    isLoading,
    isError: request.status === 'error',
    error: request.error,
    reload: request.reload,
    tickets: describeTickets(request.data?.items ?? [], Date.now()),
  }
}
