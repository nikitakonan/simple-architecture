import type { FlagsStore } from '../listFlags'

/** An in-memory `FlagsStore` for task tests. */
export function fakeFlags(
  initial: Record<string, boolean> = {},
  version = 1,
): FlagsStore {
  const map = new Map(Object.entries(initial))
  return {
    read: async () => ({ version, flags: new Map(map) }),
    set: async (name, enabled) => {
      if (map.get(name) === enabled) return
      map.set(name, enabled)
      version += 1
    },
  }
}
