/**
 * Analytics configuration
 *
 * Centralized analytics provider selection. The runtime stays a no-op until
 * ANALYTICS_PROVIDER (or NEXT_PUBLIC_ANALYTICS_PROVIDER) is set and the
 * matching provider credentials are present.
 */

import { env } from '@/config/env'

export const analyticsProviders = ['none', 'posthog'] as const
export type AnalyticsProviderName = (typeof analyticsProviders)[number]

export const DEFAULT_POSTHOG_HOST = 'https://us.i.posthog.com'

export const getPostHogProjectToken = () =>
  env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN || env.NEXT_PUBLIC_POSTHOG_KEY

export const getPostHogHost = () => env.NEXT_PUBLIC_POSTHOG_HOST || DEFAULT_POSTHOG_HOST

const isAnalyticsProviderName = (value: string | undefined): value is AnalyticsProviderName =>
  Boolean(value && analyticsProviders.includes(value as AnalyticsProviderName))

const readProviderName = (): AnalyticsProviderName => {
  // Server-only ANALYTICS_PROVIDER is unavailable in the browser bundle.
  if (typeof window === 'undefined') {
    const serverProvider = env.ANALYTICS_PROVIDER
    if (isAnalyticsProviderName(serverProvider) && serverProvider !== 'none') {
      return serverProvider
    }
  }

  const publicProvider = env.NEXT_PUBLIC_ANALYTICS_PROVIDER
  return isAnalyticsProviderName(publicProvider) ? publicProvider : 'none'
}

export const isPostHogConfigured = () => Boolean(getPostHogProjectToken())

/**
 * Resolve the active analytics provider.
 * Returns `none` when analytics is unset or the selected provider is missing credentials.
 */
export const getConfiguredAnalyticsProvider = (): AnalyticsProviderName => {
  const provider = readProviderName()

  if (provider === 'posthog' && isPostHogConfigured()) {
    return 'posthog'
  }

  return 'none'
}

export const isAnalyticsEnabled = () => getConfiguredAnalyticsProvider() !== 'none'
