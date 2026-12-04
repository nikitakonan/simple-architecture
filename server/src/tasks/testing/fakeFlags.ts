import type { FlagsStore } from '../listFlags'

/** An in-memory `FlagsStore` for task tests. */
export function fakeFlags(initial: Record<string, boolean> = {}): FlagsStore {
  const map = new Map(Object.entries(initial))
  return {
    list: async () => new Map(map),
    set: async (name, enabled) => {
      map.set(name, enabled)
    },
  }
}
