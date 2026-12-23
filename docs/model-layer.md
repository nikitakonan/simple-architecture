# Model layer

## Model layer: `api/` and `hooks/`

- `src/api/` holds plain TypeScript with no React: request functions, response
  types, and other concrete implementations that tasks depend on. Every
  request function accepts an `AbortSignal` so callers can cancel it.

  ```ts
  // src/api/shows.ts (simplified)
  import type { ShowsPage, ShowsPageRequest } from './types'

  export async function fetchShowsPage(
    { query, genre, page }: ShowsPageRequest,
    signal?: AbortSignal,
  ): Promise<ShowsPage> {
    const params = new URLSearchParams({ q: query, page: String(page) })
    if (genre) params.set('genre', genre)
    const response = await fetch(
      `${import.meta.env.VITE_API_URL}/shows?${params}`,
      { signal },
    )
    if (!response.ok) {
      throw new Error(`API request failed: ${response.status}`)
    }
    return response.json()
  }
  ```

- `src/hooks/` holds reusable hooks that aren't tied to one view, like
  `useDebounce`. A hook used by one component lives in that component's
  `logic/` folder instead (`Home/logic/useShowsPage.ts` calls the
  API client and keeps the `AbortController` and the loading, error, and
  success states). Presenters use these hooks; views
  never import them. A shared hook
  may call tasks from `src/tasks/`, but never tasks from a component's
  `logic/tasks/`.

### Stores: `src/stores/`

State that several components share (the favorites, the session) lives in
[zustand](https://zustand.docs.pmnd.rs/) stores. A store is the client's
**database**: it holds data and nothing else.

- A store is a module-level singleton made with `createStore` from
  `zustand/vanilla`. It has no actions, no React, and no app imports except
  types from `api/types`.
- Its data shape is in `stores/types.ts`.
- **All logic is in tasks, and tasks use the store directly.** A task imports
  the store module and reads and writes it with `getState()` and
  `setState(patch)`; only the API is passed in. Its test uses the real store,
  which `src/test/setup.ts` empties after each test:

  ```ts
  // src/tasks/toggleFavorite.ts (excerpt)
  import { favoritesStore } from '~/stores/favoritesStore'

  export async function toggleFavorite(show: Show, api: FavoritesApi) {
    const state = favoritesStore.getState()
    if (isSavingFavorite(state, show.id)) return
    // ...
    showToast(describeFavoriteChange({ name: show.name, favorite }))
  }
  ```

- **Reading** goes through a local hook of the component that needs the data,
  shaped for that component: `Favorites/logic/useFavorites()` returns the list,
  `ShowCard/logic/useFavoriteStatus(id)` returns one card's two booleans. The
  presenter depends on that hook, not on the store, and each hook reads only
  what its component shows, with `useStore`, so it re-renders only when that
  changes. A hook moves to `src/hooks/` only when a second component needs it.
- **Writing** is a call to a task. A handler calls it with the real API
  passed in; a hook isn't needed just to return a function that calls a task.
  ShowCard's and Favorites' presenters both call `toggleFavorite` this way.
  A hook is used only when writing needs React, like
  `Home/logic/useLoadFavorites()`, which loads the list in an effect when
  the page mounts. Presenter tests replace the task with
  `vi.mock('~/tasks/toggleFavorite')`:

  ```ts
  // src/routes/Home/ShowCard/logic/usePresenter.ts (excerpt)
  toggleFavorite: () => void toggleFavorite(show, favoritesApi),
  ```

- Such a hook holds no rules of its own: anything beyond passing dependencies
  in is a task.
- A selector returns a primitive or a stored value, never a new object or
  array, or the component re-renders forever. Selection rules are tasks too:
  `useStore(favoritesStore, (state) => isFavorite(state, showId))`.
- Local UI state (an open panel, a selected genre) stays in `useState` in its
  presenter. Move it into a store only when another component needs it.
- `src/test/setup.ts` resets every store after each test.

### Libs: `src/libs/`

A lib is a module that could be an npm package written by you or your team:
it solves one general problem (feature flags) and knows nothing about this
app. It can hold functions, hooks, constants and types. Each lib is a
folder, `src/libs/<name>/`, in two parts:

```
src/libs/featureFlags/
├── README.md            # what the lib does and its public API
├── index.ts             # the lib's public API (the "npm package" entry)
├── createFeatureFlagsClient.ts, startPolling.ts, useFlag.ts, ...
└── adapters/
    └── index.ts         # the adapter: the only part the app imports
```

- **The core** (everything outside `adapters/`) is standalone. It imports
  only its own files and npm packages (`react`, `zustand`), never the app
  (`~/...`, `../`). What it needs from the app, like how to load the flags,
  it gets as options. The rules for components, presenters and tasks don't
  apply inside it: it is a black box with its own structure. Files still
  stay within 120 lines. Colocate tests with the modules they exercise and
  focus them on the lib's behavior and regression risks.
- **The adapter** (`adapters/`) is where this app meets the lib. It is the
  only part allowed to import both the app (`~/api/flags`) and the lib's
  `index.ts` (`../index`). It creates the lib's instance with the app's
  dependencies and exports the app's own interface:

  ```ts
  // src/libs/featureFlags/adapters/index.ts (excerpt)
  const client = createFeatureFlagsClient({
    load: async (signal) => (await fetchFlags(signal)).flags,
  })

  export function useFlag(name: string): boolean {
    return useClientFlag(client, name)
  }
  ```

- **The app imports only the adapter** (`~/libs/featureFlags/adapters`,
  `~/libs/toast/adapters`),
  never the core. Replacing the lib (with a vendor SDK, say) or changing its
  API then touches one file, and tests mock one module.
- Hooks in the core are plain exported functions that take what they work
  on, like `useFlag(client, name)`, the way zustand's
  `useStore(store, selector)` does: Biome refuses hooks made inside a
  factory. The adapter binds them to its instance (`useFlag(name)`).

The libs today:

- `libs/featureFlags`: reads the flags an admin sets on the server and polls
  for changes (below).
- `libs/toast`: one short message at a time that hides itself. Tasks call
  `showToast(text)`, Home's presenter reads `useToast()` and renders
  `~/ui/Toast`; the lib holds the state and the timer, `ui/` the look.
- `libs/analytics`: sends analytics events in batches with
  `navigator.sendBeacon`, tracks pages and reports uncaught errors (below).

Feature flags are created and switched by an admin on the API server
(`GET /flags/set?<name>=true|false` in the browser); the app only consumes
them. The App presenter starts the polling (`useFeatureFlagsPolling()`),
hooks and presenters read a flag with `useFlag('name')`, and a task outside
React calls `isFlagEnabled('name')`. A flag the server doesn't have is off,
unless the adapter gives it a `fallback` value.

Analytics events are recorded with `track(name, props)` from
`~/libs/analytics/adapters`:

- **Every event is typed** in `libs/analytics/adapters/events.ts`: add a new
  event there first, so a wrong name or detail fails the type check. A name
  says what happened, in the past tense (`favorite_added`, not
  `star_clicked`); `undefined` means the event has no details.
- **Track the outcome where it is known**, like any other rule: in the task
  (`toggleFavorite` tracks `favorite_added` after the server agrees), or in
  the presenter or local hook for UI-only actions (the favorites panel).
  Decisions about what counts are tasks (`trackGenreChange` skips a click
  that changes nothing).
- **Never track who the user is**: no email or other personal data. The
  context (page, signed-in or not, flags, build) is added by the adapter.
- `main.tsx` calls `startAnalytics()` once, before rendering; the App
  presenter reports the page of the current route with
  `useTrackPage(getPage(pathname))`.
