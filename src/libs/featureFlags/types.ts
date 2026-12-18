/** Flag values by name. */
export type FlagValues = Record<string, boolean>

/**
 * Loads the current flags from wherever they live (an API, a file, a
 * vendor). Called on every poll; cancel the work when `signal` aborts.
 */
export type LoadFlags = (
  signal: AbortSignal,
) => Promise<Record<string, unknown>>

export type FeatureFlagsClientOptions = {
  load: LoadFlags
  /**
   * The value of a flag while the source doesn't have it (before the first
   * load too). A flag in neither is off.
   */
  fallback?: FlagValues
  /** How often to check for changes while the page is visible: 30 s. */
  pollIntervalMs?: number
  /** Called when a load fails; the flags keep their last values. */
  onError?: (error: unknown) => void
}

/**
 * Reads the flags someone else creates and sets (an admin, a vendor's
 * dashboard). The client only consumes them: it can't change a flag.
 */
export type FeatureFlagsClient = {
  /** The value of a flag right now; `false` for a flag nobody created. */
  isEnabled: (name: string) => boolean
  /**
   * Whether the first load has ended, worked or not. Until then a flag that
   * is off may only be not loaded yet.
   */
  isReady: () => boolean
  /** Calls `listener` after the flags are loaded; returns the unsubscribe. */
  subscribe: (listener: () => void) => () => void
  /** Starts polling; returns the stop. Call it once, from the app's root. */
  start: () => () => void
}
