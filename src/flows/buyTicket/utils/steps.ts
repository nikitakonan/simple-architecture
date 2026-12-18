import { PATHS } from '~/utils/paths'

/** The steps that each add a choice to the purchase, in order. */
export const CHOICE_STEPS = ['theater', 'showtime', 'seat'] as const

/** Every step of the flow, in order; each is a sub-path of the flow. */
export const STEPS = [...CHOICE_STEPS, 'summary'] as const

export type ChoiceStep = (typeof CHOICE_STEPS)[number]
export type Step = (typeof STEPS)[number]

/** The full path of a step: `/buy/seat`. */
export function getStepPath(step: Step): string {
  return `${PATHS.buyTicket}/${step}`
}

/** The step a path shows, or `null` when it isn't one. */
export function findStep(pathname: string): Step | null {
  const last = pathname.split('/').pop()
  return STEPS.find((step) => step === last) ?? null
}
