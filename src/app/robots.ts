import { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
    },
    sitemap: 'https://esafety-6yv7ed5mg-rak-site-safety-services.vercel.app/sitemap.xml',
  }
}
