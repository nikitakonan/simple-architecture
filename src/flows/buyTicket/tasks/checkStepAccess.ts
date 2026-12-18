import type { PurchaseState } from '~/flows/buyTicket/stores/types'

import {
  CHOICE_STEPS,
  getStepPath,
  STEPS,
  type Step,
} from '~/flows/buyTicket/utils/steps'
import { PATHS } from '~/utils/paths'

/** Where to send the user instead of a step they can't open yet. */
export type StepRedirect = { to: string; state?: unknown }

/**
 * Whether `step` can open: there is a show, the user is signed in, and every
 * earlier step has its choice. Otherwise, where to go instead: the search, the
 * sign-in (which comes back here), or the first step still to choose.
 */
export function checkStepAccess(
  step: Step,
  purchase: PurchaseState,
  isSignedIn: boolean,
): StepRedirect | null {
  if (!purchase.show) return { to: PATHS.home }
  if (!isSignedIn) {
    return { to: PATHS.login, state: { returnTo: getStepPath(step) } }
  }
  const missing = CHOICE_STEPS.slice(0, STEPS.indexOf(step)).find(
    (choice) => purchase[choice] === null,
  )
  return missing ? { to: getStepPath(missing) } : null
}
