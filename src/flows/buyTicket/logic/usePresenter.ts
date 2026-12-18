import { decideFlowAccess } from './tasks/decideFlowAccess'

import { useFlag, useFlagsReady } from '~/libs/featureFlags/adapters'

export function usePresenter() {
  // Buying tickets is being built, so the whole flow is behind a flag.
  return {
    access: decideFlowAccess({
      flagsReady: useFlagsReady(),
      enabled: useFlag('buyTicket'),
    }),
  }
}
