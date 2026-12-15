// The public API of the analytics lib. Only its adapter imports it.
export { createAnalytics } from './createAnalytics'
export { createErrorReporter } from './createErrorReporter'
export { createPageTracker } from './createPageTracker'
export { createStoredId } from './createStoredId'
export type { ErrorReport } from './describeError'
export type { Analytics, AnalyticsOptions, TrackedEvent } from './types'
