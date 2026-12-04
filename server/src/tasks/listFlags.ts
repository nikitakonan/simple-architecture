import type { FeatureFlags } from '../contract'

/** Where feature flags are kept: a `Map` for now, a database later. */
export type FlagsStore = {
  /** Every flag by name. */
  list: () => Promise<Map<string, boolean>>
  set: (name: string, enabled: boolean) => Promise<void>
}

/** All feature flags, sorted by name, as the client reads them. */
export async function listFlags(store: FlagsStore): Promise<FeatureFlags> {
  const entries = [...(await store.list())].sort(([a], [b]) =>
    a.localeCompare(b),
  )
  return { flags: Object.fromEntries(entries) }
}
