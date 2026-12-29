import { getSiteJsonLd } from '@/lib/seo'

export const JsonLd = () => {
  return (
    <script
      type='application/ld+json'
      dangerouslySetInnerHTML={{ __html: JSON.stringify(getSiteJsonLd()) }}
    />
  )
}
