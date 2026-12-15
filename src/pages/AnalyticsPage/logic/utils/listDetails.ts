/** The details that are known, in order, without the missing ones. */
export function listDetails(...details: (string | null | false)[]): string[] {
  return details.filter((detail): detail is string => Boolean(detail))
}
