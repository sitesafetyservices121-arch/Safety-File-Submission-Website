import { MetadataRoute } from 'next'

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: 'https://esafety-6yv7ed5mg-rak-site-safety-services.vercel.app',
      lastModified: new Date(),
      changeFrequency: 'yearly',
      priority: 1,
    },
    {
      url: 'https://esafety-6yv7ed5mg-rak-site-safety-services.vercel.app/login',
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: 'https://esafety-6yv7ed5mg-rak-site-safety-services.vercel.app/dashboard',
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.5,
    },
    {
        url: 'https://esafety-6yv7ed5mg-rak-site-safety-services.vercel.app/employees',
        lastModified: new Date(),
        changeFrequency: 'weekly',
        priority: 0.5,
    },
    {
        url: 'https://esafety-6yv7ed5mg-rak-site-safety-services.vercel.app/expiry-tracking',
        lastModified: new Date(),
        changeFrequency: 'weekly',
        priority: 0.5,
    },
    {
        url: 'https://esafety-6yv7ed5mg-rak-site-safety-services.vercel.app/incident-reporting',
        lastModified: new Date(),
        changeFrequency: 'weekly',
        priority: 0.5,
    },
    {
        url: 'https://esafety-6yv7ed5mg-rak-site-safety-services.vercel.app/ohs-act',
        lastModified: new Date(),
        changeFrequency: 'weekly',
        priority: 0.5,
    },
    {
        url: 'https://esafety-6yv7ed5mg-rak-site-safety-services.vercel.app/safety-files',
        lastModified: new Date(),
        changeFrequency: 'weekly',
        priority: 0.5,
    },
    {
        url: 'https://esafety-6yv7ed5mg-rak-site-safety-services.vercel.app/training-records',
        lastModified: new Date(),
        changeFrequency: 'weekly',
        priority: 0.5,
    },
  ]
}
