import { useStore } from 'zustand'

import { sessionStore } from '~/stores/sessionStore'

/** Whether the app is still asking the server who is signed in. */
export function useSessionChecking(): boolean {
  return useStore(sessionStore, (state) => state.status === 'checking')
}
