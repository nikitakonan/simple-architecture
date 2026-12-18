# featureFlags

A client for feature flags that someone else creates and sets: an admin, a
flags service, a vendor's dashboard. The app only consumes them: it reads
them, polls for changes, and re-renders what depends on them. It never
creates or changes a flag.

A standalone module: it imports only React, zustand and its own files, so it
could be published to npm as is. The app tells it how to load the flags.

## Usage

In this app, only the adapter (`adapters/index.ts`) uses the lib: it creates
the client with the app's API and exports `useFlag(name)`,
`useFeatureFlagsPolling()` and `isFlagEnabled(name)`. The rest of the app
imports `~/libs/featureFlags/adapters`.

```ts
// adapters/index.ts: the client, made once at module level.
import { createFeatureFlagsClient, useFlag as useClientFlag } from '../index'

const client = createFeatureFlagsClient({
  load: async (signal) => (await fetchFlags(signal)).flags,
  pollIntervalMs: 30_000,
  onError: (error) => console.warn('Could not load feature flags', error),
})

export function useFlag(name: string): boolean {
  return useClientFlag(client, name)
}
```

## Behaviour

- Every flag the source has is read, whatever its name, so a flag an admin
  creates reaches the app with the next poll. A value that isn't a boolean
  is skipped.
- A flag the source doesn't have takes its `fallback` value, or is off. The
  fallback doesn't create a flag; it only says what the app does without it.
- Until the first load, and while loading fails, the flags are the fallback
  (or the last loaded values).
- Polling loads at once, then `pollIntervalMs` after each load ends, so
  requests never overlap. A hidden tab doesn't poll and loads as soon as it
  is shown again. The stop cancels the running load. Start it once, from
  the app's root (`useFlagsPolling`).
- `useFlag` re-renders only when its own flag changes.
- `isReady()` turns true when the first load ends, even if it failed. Use
  it to wait before treating an off flag as off, like a route that is
  opened directly and would otherwise redirect before the flags arrive.

## API

| Member            | What it does                                         |
| ----------------- | ---------------------------------------------------- |
| `isEnabled(name)` | The value of a flag right now                        |
| `isReady()`       | Whether the first load has ended, worked or not      |
| `subscribe(fn)`   | Calls `fn` after every load; returns the unsubscribe |
| `start()`         | Starts polling; returns the stop                     |

React hooks, exported next to `createFeatureFlagsClient`:

| Hook                     | What it does                                      |
| ------------------------ | ------------------------------------------------- |
| `useFlag(flags, name)`   | The value of one flag; re-renders when it changes |
| `useFlagsPolling(flags)` | Polls while the calling component is mounted      |
| `useFlagsReady(flags)`   | `isReady()`; re-renders when the first load ends  |
