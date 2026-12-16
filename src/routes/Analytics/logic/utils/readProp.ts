import type { EventValue } from '~/api/types'

type Props = Record<string, EventValue>

/** A text detail of an event, or `null` when it's missing or not text. */
export function readText(props: Props, key: string): string | null {
  const value = props[key]
  return typeof value === 'string' && value !== '' ? value : null
}

/** A number detail of an event, or `null` when it's missing or not a number. */
export function readNumber(props: Props, key: string): number | null {
  const value = props[key]
  return typeof value === 'number' && Number.isFinite(value) ? value : null
}

/** Picks the label of a known value, like `card` → `from the show card`. */
export function readLabel(
  props: Props,
  key: string,
  labels: Record<string, string>,
): string | null {
  const value = readText(props, key)
  return value === null ? null : (labels[value] ?? value)
}
