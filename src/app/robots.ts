import type { MetadataRoute } from 'next'
import { APP_URL } from '@/lib/app-url'


export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/', '/demo', '/signup', '/login'],
        disallow: [
          '/dashboard',
          '/invoices/',
          '/clients/',
          '/profile',
          '/api/',
          '/onboarding',
        ],
      },
    ],
    sitemap: `${APP_URL}/sitemap.xml`,
    host: APP_URL,
  }
}
