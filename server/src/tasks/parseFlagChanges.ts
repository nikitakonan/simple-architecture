export type ParsedFlagChanges =
  | { ok: true; value: Map<string, boolean> }
  | { ok: false; error: string }

const NAME = /^[A-Za-z][\w-]{0,63}$/

/**
 * Validates the query string of `GET /flags/set?<name>=true|false`: at least
 * one flag, every name a short identifier, every value `true` or `false`.
 */
export function parseFlagChanges(
  params: Record<string, string>,
): ParsedFlagChanges {
  const changes = new Map<string, boolean>()
  for (const [name, value] of Object.entries(params)) {
    if (!NAME.test(name)) {
      return { ok: false, error: `"${name}" is not a valid flag name.` }
    }
    if (value !== 'true' && value !== 'false') {
      return { ok: false, error: `Flag "${name}" must be true or false.` }
    }
    changes.set(name, value === 'true')
  }
  if (changes.size === 0) {
    return { ok: false, error: 'Pass at least one flag, like ?name=true.' }
  }
  return { ok: true, value: changes }
}
