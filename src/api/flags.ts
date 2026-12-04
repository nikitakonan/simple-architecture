import { requestJson } from './request'
import type { FeatureFlags } from './types'

/**
 * `GET /flags`: every feature flag. The server sends the flags version as
 * the ETag with `no-cache`, so the browser asks with `If-None-Match` and an
 * unchanged answer is a `304` with no body. Flags aren't personal: no cookie.
 */
export function fetchFlags(signal?: AbortSignal): Promise<FeatureFlags> {
  return requestJson('/flags', { signal })
}
