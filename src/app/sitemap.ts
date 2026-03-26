import type { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: '/', lastModified: new Date(), changeFrequency: 'weekly', priority: 1 },
    { url: '/pricing', lastModified: new Date(), changeFrequency: 'monthly', priority: 0.8 },
    { url: '/login', lastModified: new Date(), changeFrequency: 'monthly', priority: 0.5 },
  ];
}
