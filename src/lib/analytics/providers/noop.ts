/**
 * No-op analytics provider.
 * Used when ANALYTICS_PROVIDER is unset or the selected provider is not configured.
 */

import type { AnalyticsProvider } from '../types'

export const createNoopProvider = (): AnalyticsProvider => {
  return {
    name: 'none',
    capture: async () => {},
    identify: async () => {},
    reset: async () => {},
  }
}
