export type ParsedId =
  | { ok: true; value: number }
  | { ok: false; error: string }

/** Validates an id in a path, like `:theaterId`: a positive integer. */
export function parseId(value: string, name: string): ParsedId {
  const id = Number(value)
  if (!/^\d+$/.test(value) || !Number.isSafeInteger(id) || id < 1) {
    return { ok: false, error: `${name} must be a positive integer.` }
  }
  return { ok: true, value: id }
}
