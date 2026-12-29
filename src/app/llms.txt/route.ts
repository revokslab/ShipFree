import { getBrandConfig } from '@/config/branding'
import { siteConfig } from '@/lib/seo'
import { getBaseUrl } from '@/lib/utils'

export const dynamic = 'force-dynamic'

export const GET = () => {
  const brand = getBrandConfig()
  const baseUrl = getBaseUrl().replace(/\/$/, '')

  const body = `# ${brand.name}

> ${siteConfig.description}

${brand.name} is a free, open-source Next.js SaaS boilerplate with authentication, payments, email, and storage.

## Pages

- [Home](${baseUrl}/): Product overview, features, and pricing
- [Privacy](${baseUrl}/privacy): Privacy policy
- [Terms](${baseUrl}/terms): Terms of service
- [Licenses](${baseUrl}/licenses): License information

## Optional

- [Sitemap](${baseUrl}/sitemap.xml)
- [Robots](${baseUrl}/robots.txt)
`

  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  })
}
