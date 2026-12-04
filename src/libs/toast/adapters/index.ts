import {
  createToaster,
  type ToastMessage,
  useToast as useToasterToast,
} from '../index'

// The adapter: the one place where this app meets the lib. The app shows a
// message with `showToast` (from tasks) and reads it with `useToast` (in the
// presenter that renders `~/ui/Toast`).

const toaster = createToaster({ durationMs: 3000 })

/** Shows one short message; a new one replaces the old one. */
export function showToast(text: string): void {
  toaster.show(text)
}

/** The message on screen, or `null`; re-renders when it changes. */
export function useToast(): ToastMessage | null {
  return useToasterToast(toaster)
}

/** The message on screen outside React, for tests. */
export function getToast(): ToastMessage | null {
  return toaster.getToast()
}

/** Hides the message; the test setup calls it after each test. */
export function clearToast(): void {
  toaster.clear()
}
