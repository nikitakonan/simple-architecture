import { baseUrl } from './request'
import type { AnalyticsEvent, EventsBatch } from './types'

/**
 * `POST /events`: hands analytics events to the browser, which delivers them
 * in the background even if the tab is closing. There is no answer to wait
 * for. A string body goes as `text/plain`, which needs no CORS preflight.
 */
export function sendEvents(events: AnalyticsEvent[]): void {
  const url = `${baseUrl()}/events`
  const body = JSON.stringify({ events } satisfies EventsBatch)
  // `false` means the browser's beacon queue (64 KB) is full.
  if (navigator.sendBeacon(url, body)) return

  // Losing analytics is fine, so a failure is nobody's problem. The session
  // cookie goes along, as with a beacon: it tells the API whose events these are.
  fetch(url, {
    method: 'POST',
    body,
    keepalive: true,
    credentials: 'include',
  }).catch(() => {})
}
