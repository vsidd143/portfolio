import type { MetadataRoute } from 'next';
import { getSiteUrl, isProductionUrlConfigured } from '@/lib/site';

export default function robots(): MetadataRoute.Robots {
  const siteUrl = getSiteUrl();

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/api/'],
      },
    ],
    ...(isProductionUrlConfigured() ? { sitemap: `${siteUrl}/sitemap.xml` } : {}),
  };
}
