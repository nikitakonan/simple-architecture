import { createStore } from 'zustand/vanilla'

import type { Toaster, ToasterOptions, ToastMessage } from './types'

const DEFAULT_DURATION_MS = 3000

/** Creates a toaster: one per app, made at module level. */
export function createToaster({
  durationMs = DEFAULT_DURATION_MS,
}: ToasterOptions = {}): Toaster {
  const store = createStore<{ toast: ToastMessage | null }>()(() => ({
    toast: null,
  }))
  let lastId = 0

  return {
    show(text) {
      // A new id every time, so the same text shown twice restarts the timer.
      lastId += 1
      const id = lastId
      store.setState({ toast: { id, text } })

      // Only the latest message hides itself; an older timer can't cut it short.
      setTimeout(() => {
        if (store.getState().toast?.id === id) store.setState({ toast: null })
      }, durationMs)
    },
    clear: () => store.setState({ toast: null }),
    getToast: () => store.getState().toast,
    subscribe: (listener) => store.subscribe(listener),
  }
}
