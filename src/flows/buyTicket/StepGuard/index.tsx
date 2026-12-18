import { Navigate, Outlet } from 'react-router'

import { Waiting } from '~/flows/buyTicket/components/Waiting'

import { usePresenter } from './logic/usePresenter'

/**
 * Wraps the steps: a step opens only for a signed-in user who made the
 * choices before it. Anyone else is sent where they can go on.
 */
export function StepGuard() {
  const { isWaiting, redirect } = usePresenter()

  if (isWaiting) return <Waiting />
  if (redirect) {
    return <Navigate to={redirect.to} state={redirect.state} replace />
  }
  return <Outlet />
}
