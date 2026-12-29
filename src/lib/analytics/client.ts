/**
 * Client-side analytics initialization.
 * Dynamically loads PostHog only when the provider is configured.
 */

import {
  getPostHogHost,
  getPostHogProjectToken,
  getConfiguredAnalyticsProvider,
} from '@/config/analytics'

let initialized = false

export const initAnalyticsClient = async () => {
  if (initialized || typeof window === 'undefined') return
  if (getConfiguredAnalyticsProvider() !== 'posthog') return

  const token = getPostHogProjectToken()
  if (!token) return

  const { default: posthog } = await import('posthog-js')

  posthog.init(token, {
    api_host: getPostHogHost(),
    defaults: '2026-08-30',
    capture_pageview: true,
    persistence: 'localStorage+cookie',
  })

  initialized = true
}
