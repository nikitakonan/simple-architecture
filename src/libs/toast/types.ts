/** One message on screen. `id` changes with every message, even the same text. */
export type ToastMessage = { id: number; text: string }

export type ToasterOptions = {
  /** How long a message stays on screen: 3 s. */
  durationMs?: number
}

/** Shows one short message at a time; a new one replaces the old one. */
export type Toaster = {
  show: (text: string) => void
  /** Hides the message now. */
  clear: () => void
  /** The message on screen, or `null`. */
  getToast: () => ToastMessage | null
  /** Calls `listener` after the message changes; returns the unsubscribe. */
  subscribe: (listener: () => void) => () => void
}
