/**
 * Analytics module
 *
 * Provider-based analytics with a no-op default.
 *
 * Usage:
 * ```ts
 * import { captureEvent, identifyUser } from '@/lib/analytics'
 *
 * await captureEvent('signup_completed', { distinctId: user.id })
 * await identifyUser(user.id, { properties: { email: user.email } })
 * ```
 */

import { getAnalyticsProvider } from './providers'
import type { AnalyticsCaptureOptions, AnalyticsIdentifyOptions } from './types'

export const captureEvent = async (event: string, options?: AnalyticsCaptureOptions) => {
  await getAnalyticsProvider().capture(event, options)
}

export const identifyUser = async (distinctId: string, options?: AnalyticsIdentifyOptions) => {
  await getAnalyticsProvider().identify(distinctId, options)
}

export const resetAnalytics = async () => {
  await getAnalyticsProvider().reset()
}

export { getAnalyticsProvider } from './providers'
export { getConfiguredAnalyticsProvider, isAnalyticsEnabled } from '@/config/analytics'
export type {
  AnalyticsCaptureOptions,
  AnalyticsIdentifyOptions,
  AnalyticsProperties,
  AnalyticsProvider,
} from './types'
