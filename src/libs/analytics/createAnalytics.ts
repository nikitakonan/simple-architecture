import type { Analytics, AnalyticsOptions, TrackedEvent } from './types'

/** Creates an analytics client: one per app, made at module level. */
export function createAnalytics({
  send,
  getIds,
  getContext = () => ({}),
  onHide,
  onShow,
  onError,
  flushAfterMs = 5000,
  maxBatch = 10,
  newId = () => crypto.randomUUID(),
}: AnalyticsOptions): Analytics {
  let queue: TrackedEvent[] = []
  let timer: ReturnType<typeof setTimeout> | undefined

  // A failure in analytics must never break what the user is doing.
  const attempt = (action: () => void) => {
    try {
      action()
    } catch (error) {
      onError?.(error)
    }
  }

  const flush = () => {
    clearTimeout(timer)
    timer = undefined
    const batch = queue
    queue = []
    if (batch.length > 0) attempt(() => send(batch))
  }

  return {
    track(name, props = {}) {
      attempt(() => {
        queue.push({
          id: newId(),
          name,
          time: Date.now(),
          ...getIds(),
          context: getContext(),
          props,
        })
        if (queue.length >= maxBatch) flush()
        else timer ??= setTimeout(flush, flushAfterMs)
      })
    },
    flush,
    start() {
      // The last moment the browser promises to tell a page about. A closed
      // tab may never get `unload`, least of all on a phone.
      const hide = () => {
        if (onHide) attempt(onHide)
        flush()
      }
      const changeVisibility = () => {
        if (document.visibilityState === 'hidden') hide()
        else if (onShow) attempt(onShow)
      }
      document.addEventListener('visibilitychange', changeVisibility)
      // Older Safari skips `visibilitychange` when it leaves the page.
      window.addEventListener('pagehide', hide)
      return () => {
        document.removeEventListener('visibilitychange', changeVisibility)
        window.removeEventListener('pagehide', hide)
      }
    },
  }
}
