export type StoredIdOptions = {
  key: string
  /** A function, because merely reading `localStorage` can throw. */
  getStorage: () => Storage
  newId?: () => string
}

/**
 * Returns a function that gives the same random id every time: the stored
 * one, or a new one that it stores. Where storage is blocked, the id lasts
 * until the page is closed.
 */
export function createStoredId({
  key,
  getStorage,
  newId = () => crypto.randomUUID(),
}: StoredIdOptions): () => string {
  let id: string | null = null

  return () => {
    if (id) return id
    try {
      id = getStorage().getItem(key)
    } catch {
      // Storage is blocked: make an id below.
    }
    if (id) return id

    id = newId()
    try {
      getStorage().setItem(key, id)
    } catch {
      // Storage is blocked or full: this page load still has its id.
    }
    return id
  }
}
