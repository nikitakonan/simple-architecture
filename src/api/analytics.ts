import { requestJson } from './request'
import type { AnalyticsHistory, AnalyticsUsers } from './types'

/** `GET /analytics/users`: the users with events, and the guests' group. */
export function fetchAnalyticsUsers(
  signal?: AbortSignal,
): Promise<AnalyticsUsers> {
  return requestJson('/analytics/users', { signal })
}

/**
 * What one user did, the newest first: `email`, or `null` for everything done
 * without signing in.
 */
export function fetchHistory(
  email: string | null,
  signal?: AbortSignal,
): Promise<AnalyticsHistory> {
  const path =
    email === null
      ? '/analytics/anonymous/events'
      : `/analytics/users/${encodeURIComponent(email)}/events`
  return requestJson(path, { signal })
}
