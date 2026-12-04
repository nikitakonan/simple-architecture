import { useSyncExternalStore } from 'react'

import type { Toaster, ToastMessage } from './types'

/** The message on screen, or `null`; re-renders when it changes. */
export function useToast(toaster: Toaster): ToastMessage | null {
  return useSyncExternalStore(toaster.subscribe, toaster.getToast)
}
