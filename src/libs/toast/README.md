# toast

One short message at a time, like "Saved" or "Couldn't connect". A new
message replaces the old one, and each hides itself after a while. The lib
holds the state and the timer; how the message looks is up to the app.

A standalone module: it imports only React, zustand and its own files, so it
could be published to npm as is.

## Usage

In this app, only the adapter (`adapters/index.ts`) uses the lib. The rest
of the app imports `~/libs/toast/adapters`:

```ts
showToast('Saved') // anywhere, tasks included
const toast = useToast() // in the presenter that renders ~/ui/Toast
```

```ts
// adapters/index.ts: the toaster, made once at module level.
const toaster = createToaster({ durationMs: 3000 })

export function showToast(text: string): void {
  toaster.show(text)
}
```

## Behaviour

- Every message gets a new `id`, even with the same text, so the timer
  restarts and a screen reader announces it again (use it as a React `key`).
- Only the latest message hides itself: the timer of a replaced message
  leaves the new one alone.

## API

| Member          | What it does                                              |
| --------------- | --------------------------------------------------------- |
| `show(text)`    | Shows a message for `durationMs` (3 s by default)         |
| `clear()`       | Hides the message now                                     |
| `getToast()`    | The message on screen (`{ id, text }`) or `null`          |
| `subscribe(fn)` | Calls `fn` after the message changes; returns unsubscribe |

React hook, exported next to `createToaster`:

| Hook                | What it does                                      |
| ------------------- | ------------------------------------------------- |
| `useToast(toaster)` | The message on screen; re-renders when it changes |
