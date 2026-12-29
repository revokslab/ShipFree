import type { MetadataRoute } from 'next'
import { publicSitemapPaths } from '@/lib/seo'
import { getBaseUrl } from '@/lib/utils'

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = getBaseUrl().replace(/\/$/, '')
  const lastModified = new Date()

  return publicSitemapPaths.map((path) => ({
    url: path === '/' ? baseUrl : `${baseUrl}${path}`,
    lastModified,
    changeFrequency: path === '/' ? 'weekly' : 'monthly',
    priority: path === '/' ? 1 : 0.6,
  }))
}
