/**
 * Shared types for the analytics system.
 * All providers implement this interface so a second vendor is a file, not a refactor.
 */

import type { AnalyticsProviderName } from '@/config/analytics'

export type AnalyticsPropertyValue = string | number | boolean | null | undefined

export type AnalyticsProperties = Record<string, AnalyticsPropertyValue>

export interface AnalyticsCaptureOptions {
  distinctId?: string
  properties?: AnalyticsProperties
}

export interface AnalyticsIdentifyOptions {
  properties?: AnalyticsProperties
}

/**
 * Analytics provider interface.
 * To add a provider, create a file in providers/ and register it in the factory.
 */
export interface AnalyticsProvider {
  name: AnalyticsProviderName
  capture: (event: string, options?: AnalyticsCaptureOptions) => Promise<void>
  identify: (distinctId: string, options?: AnalyticsIdentifyOptions) => Promise<void>
  reset: () => Promise<void>
}

export type AnalyticsProviderFactory = () => AnalyticsProvider | null
