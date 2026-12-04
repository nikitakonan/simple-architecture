import { type FlagsStore, listFlags, type VersionedFlags } from './listFlags'

/** Turns every flag in `changes` on or off; an unknown name creates it. */
export async function setFlags(
  changes: Map<string, boolean>,
  store: FlagsStore,
): Promise<VersionedFlags> {
  for (const [name, enabled] of changes) await store.set(name, enabled)
  return listFlags(store)
}
