/**
 * PostHog analytics provider (server).
 *
 * Client initialization lives in `src/lib/analytics/client.ts` so this module
 * can stay on the server and use posthog-node.
 *
 * To use this provider:
 * 1. Set ANALYTICS_PROVIDER=posthog
 * 2. Set NEXT_PUBLIC_ANALYTICS_PROVIDER=posthog
 * 3. Set NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN or NEXT_PUBLIC_POSTHOG_KEY
 * 4. Optionally set NEXT_PUBLIC_POSTHOG_HOST
 */

import { PostHog } from 'posthog-node'

import { getPostHogHost, getPostHogProjectToken, isPostHogConfigured } from '@/config/analytics'
import type { AnalyticsCaptureOptions, AnalyticsIdentifyOptions, AnalyticsProvider } from '../types'

let client: PostHog | null = null

const getClient = (): PostHog | null => {
  if (client) return client

  const token = getPostHogProjectToken()
  if (!token) return null

  client = new PostHog(token, {
    host: getPostHogHost(),
    flushAt: 1,
    flushInterval: 0,
  })

  return client
}

const capture = async (event: string, options?: AnalyticsCaptureOptions) => {
  const posthog = getClient()
  if (!posthog) return

  posthog.capture({
    distinctId: options?.distinctId || 'anonymous',
    event,
    properties: options?.properties,
  })
}

const identify = async (distinctId: string, options?: AnalyticsIdentifyOptions) => {
  const posthog = getClient()
  if (!posthog) return

  posthog.identify({
    distinctId,
    properties: options?.properties,
  })
}

const reset = async () => {
  if (!client) return
  await client.shutdown()
  client = null
}

export const createPostHogProvider = (): AnalyticsProvider | null => {
  if (!isPostHogConfigured()) return null

  return {
    name: 'posthog',
    capture,
    identify,
    reset,
  }
}
