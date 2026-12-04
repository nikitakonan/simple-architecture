import type { FeatureFlags } from '../contract'

/** The flags at one moment, with the version that names that moment. */
export type FlagsSnapshot = {
  /** Goes up every time a flag changes, so it can serve as an ETag. */
  version: number
  flags: Map<string, boolean>
}

/** Where feature flags are kept: a `Map` for now, a database later. */
export type FlagsStore = {
  /** Every flag by name, read together with its version. */
  read: () => Promise<FlagsSnapshot>
  /** Sets a flag; the version goes up only if the value changes. */
  set: (name: string, enabled: boolean) => Promise<void>
}

/** The response body of the flags, and the version it belongs to. */
export type VersionedFlags = {
  version: number
  body: FeatureFlags
}

/** All feature flags, sorted by name, as the client reads them. */
export async function listFlags(store: FlagsStore): Promise<VersionedFlags> {
  const { version, flags } = await store.read()
  const entries = [...flags].sort(([a], [b]) => a.localeCompare(b))
  return { version, body: { flags: Object.fromEntries(entries) } }
}
