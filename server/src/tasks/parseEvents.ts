import type { AnalyticsEvent, EventValue } from '../contract'

export type ParsedEvents =
  | { ok: true; value: AnalyticsEvent[] }
  | { ok: false; error: string }

export const MAX_EVENTS = 50
/** Longer texts (an error's stack) are cut. */
export const MAX_TEXT = 2000
const MAX_VALUES = 20

const NAME = /^[a-z][a-z0-9_]{0,63}$/
const KEY = /^[A-Za-z]\w{0,63}$/
const ID = /^[\w-]{1,64}$/

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function matches(pattern: RegExp, value: unknown): value is string {
  return typeof value === 'string' && pattern.test(value)
}

/** A flat object of simple values, or `null` when it is anything else. */
function parseValues(input: unknown): Record<string, EventValue> | null {
  if (!isRecord(input)) return null
  const entries = Object.entries(input)
  if (entries.length > MAX_VALUES) return null

  const values: Record<string, EventValue> = {}
  for (const [key, value] of entries) {
    if (!KEY.test(key)) return null
    if (typeof value === 'string') values[key] = value.slice(0, MAX_TEXT)
    else if (typeof value === 'number' || typeof value === 'boolean')
      values[key] = value
    else if (value === null) values[key] = null
    else return null
  }
  return values
}

/** Copies only the known fields, so nothing unexpected gets stored. */
function parseEvent(input: unknown): AnalyticsEvent | null {
  if (!isRecord(input)) return null
  const { id, name, time, visitorId, visitId } = input
  const context = parseValues(input.context)
  const props = parseValues(input.props)
  if (
    !matches(ID, id) ||
    !matches(NAME, name) ||
    !matches(ID, visitorId) ||
    !matches(ID, visitId) ||
    typeof time !== 'number' ||
    !context ||
    !props
  ) {
    return null
  }
  return { id, name, time, visitorId, visitId, context, props }
}

/**
 * Validates the body of `POST /events`. The client never reads the answer, so
 * one bad event is dropped instead of refusing the good ones next to it.
 */
export function parseEvents(body: unknown): ParsedEvents {
  if (!isRecord(body) || !Array.isArray(body.events)) {
    return { ok: false, error: 'Send { "events": [...] }.' }
  }
  if (body.events.length > MAX_EVENTS) {
    return { ok: false, error: `Send at most ${MAX_EVENTS} events at once.` }
  }
  return {
    ok: true,
    value: body.events.map(parseEvent).filter((event) => event !== null),
  }
}
