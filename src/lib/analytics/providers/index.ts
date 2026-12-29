/**
 * Analytics provider registry.
 *
 * To add a provider:
 * 1. Create a file in this directory
 * 2. Implement the AnalyticsProvider interface
 * 3. Register the factory below
 * 4. Add the name to analyticsProviders in src/config/analytics.ts
 */

import { getConfiguredAnalyticsProvider } from '@/config/analytics'
import type { AnalyticsProvider } from '../types'
import { createNoopProvider } from './noop'
import { createPostHogProvider } from './posthog'

export const getAnalyticsProvider = (): AnalyticsProvider => {
  const provider = getConfiguredAnalyticsProvider()

  if (provider === 'posthog') {
    return createPostHogProvider() ?? createNoopProvider()
  }

  return createNoopProvider()
}

export { createNoopProvider, createPostHogProvider }
