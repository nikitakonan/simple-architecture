import { resetPurchase } from './resetPurchase'

import { type Navigate, PATHS } from '~/utils/paths'

/** Leaves the flow without buying: the choices are forgotten. */
export function cancelPurchase(navigate: Navigate): void {
  resetPurchase()
  navigate(PATHS.home)
}
