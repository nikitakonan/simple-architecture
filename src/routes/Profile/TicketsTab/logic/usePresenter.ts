import { fetchTickets } from '~/api/tickets'
import { useRequest } from '~/hooks/useRequest'
import { useSignedInEmail } from '~/hooks/useSignedInEmail'
import { describeTickets } from './tasks/describeTickets'

export function usePresenter() {
  const email = useSignedInEmail()

  const request = useRequest(
    email === null ? null : ['tickets', email],
    (signal) => fetchTickets(signal),
  )

  const isLoading =
    email !== null &&
    (request.status === 'idle' || request.status === 'loading')

  return {
    isLoading,
    isError: request.status === 'error',
    error: request.error,
    reload: request.reload,
    tickets: describeTickets(request.data?.items ?? [], Date.now()),
  }
}
