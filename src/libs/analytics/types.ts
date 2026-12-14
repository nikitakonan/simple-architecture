export type EventValue = string | number | boolean | null
export type EventValues = Record<string, EventValue>

/** One event as it is sent. */
export type TrackedEvent = {
  id: string
  name: string
  /** When it happened, in ms since 1970. */
  time: number
  visitorId: string
  visitId: string
  context: EventValues
  props: EventValues
}

export type AnalyticsOptions = {
  /** Delivers a batch. It must not wait: the tab may be closing. */
  send: (events: TrackedEvent[]) => void
  /** The random ids of the browser and of the visit. */
  getIds: () => { visitorId: string; visitId: string }
  /** Values added to every event, read when it happens. */
  getContext?: () => EventValues
  /** Runs when the tab is hidden or closed, before the last batch is sent. */
  onHide?: () => void
  /** Runs when a hidden tab is visible again. */
  onShow?: () => void
  /** Gets anything that goes wrong; analytics never throws at the app. */
  onError?: (error: unknown) => void
  /** The longest an event waits for others to join its batch. */
  flushAfterMs?: number
  /** A batch this big is sent right away. */
  maxBatch?: number
  newId?: () => string
}

export type Analytics = {
  track: (name: string, props?: EventValues) => void
  /** Sends the waiting events now. */
  flush: () => void
  /** Watches the tab being hidden and shown; returns how to stop. */
  start: () => () => void
}
