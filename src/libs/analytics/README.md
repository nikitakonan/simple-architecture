# analytics

Collects events and sends them in small batches, without slowing the app down
or losing the last ones when the tab closes. How a batch is delivered is up
to the app.

A standalone module: it imports only its own files, so it could be published
to npm as is.

## Usage

In this app, only the adapter (`adapters/index.ts`) uses the lib. The rest
of the app imports `~/libs/analytics/adapters`:

```ts
track('page_left', { page: 'home', durationMs: 1200 }) // tasks included
```

The names and details of the events are in `adapters/events.ts`, so a typo
fails the type check. Add a new event there first.

## Behaviour

- A batch is sent 5 s after its first event, at 10 events, or when the tab is
  hidden or closed, whichever comes first.
- `onHide` runs before that last batch is sent, so it can still add events.
- Nothing is sent again after a failure: losing an event is better than
  counting it twice.
- `track` never throws. Errors go to `onError`.
- The error reporter skips cancelled requests (`AbortError`) and reports
  the same error once.

## API

`createAnalytics({ send, getIds, ...options })`:

| Member               | What it does                                             |
| -------------------- | -------------------------------------------------------- |
| `track(name, props)` | Adds an event to the batch                               |
| `flush()`            | Sends the waiting events now                             |
| `start()`            | Watches the tab being hidden and shown; returns the stop |

Helpers:

| Function                                 | What it does                                                                                |
| ---------------------------------------- | ------------------------------------------------------------------------------------------- |
| `createStoredId({ key, getStorage })`    | Returns a getter of a random id kept in storage                                             |
| `createPageTracker({ onView, onLeave })` | Reports each page once and how long it was on screen; `current()` is the page now on screen |
| `createErrorReporter({ onReport })`      | Reports errors nobody caught, each once, up to 10 a page load                               |
