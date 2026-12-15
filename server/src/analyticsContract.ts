/**
 * The analytics part of the API contract (see `contract.ts`): what
 * `POST /events` takes and what `/analytics` returns.
 */

export type EventValue = string | number | boolean | null

/**
 * One thing the user did, as the client sends it. It never holds an email:
 * the server adds who was signed in from the session cookie.
 */
export type AnalyticsEvent = {
  id: string
  /** What happened, like `favorite_added`. */
  name: string
  /** When it happened by the client's clock, in ms since 1970. */
  time: number
  /** Random ids of the browser and of the visit, not of a user. */
  visitorId: string
  visitId: string
  /** Sent with every event: the page, whether someone is signed in... */
  context: Record<string, EventValue>
  /** Details of this kind of event, like `showId`. */
  props: Record<string, EventValue>
}

/** Body of `POST /events`, sent as `text/plain`. It answers `204`. */
export type EventsBatch = {
  events: AnalyticsEvent[]
}

/** An event as the server keeps it. */
export type RecordedEvent = AnalyticsEvent & {
  /** When the server got it, in ms since 1970: a client's clock can be wrong. */
  receivedAt: number
  /** Who was signed in when it was sent, or `null` for a guest. */
  userEmail: string | null
}

/** How much someone did, in the events the server still keeps. */
export type ActivitySummary = {
  eventCount: number
  /** Visits (tabs) the events came from. */
  visitCount: number
  /** When the last event arrived, or `null` when there is none. */
  lastSeenAt: number | null
}

export type AnalyticsUser = ActivitySummary & { email: string }

/** `GET /analytics/users`: the users with events, the latest active first. */
export type AnalyticsUsers = {
  users: AnalyticsUser[]
  /** Everything done without signing in, as one group. */
  anonymous: ActivitySummary
}

/**
 * `GET /analytics/users/:email/events` and `GET /analytics/anonymous/events`:
 * the history of one user or of the guests, the newest first.
 */
export type AnalyticsHistory = {
  events: RecordedEvent[]
}
