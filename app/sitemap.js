import { dbConnect } from '@/lib/mongodb';
import Product from '@/models/Product';
import Category from '@/models/Category';

export const revalidate = 3600;

const FALLBACK_SITE_URL = 'https://varamhouse.in';

export default async function sitemap() {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || FALLBACK_SITE_URL).replace(/\/+$/, '');
  let products = [];
  let categories = [];

  try {
    await dbConnect();
    [products, categories] = await Promise.all([
      Product.find({ isActive: true }).select('slug updatedAt').sort({ updatedAt: -1 }).limit(49000).lean(),
      Category.find({ isActive: true }).select('slug updatedAt').lean(),
    ]);
  } catch (err) {
    console.error('[sitemap] DB error:', err?.message);
  }

  const now = new Date();
  const staticRoutes = [
    { url: siteUrl, lastModified: now, changeFrequency: 'daily', priority: 1 },
    { url: `${siteUrl}/products`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
    { url: `${siteUrl}/about`, lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${siteUrl}/our-story`, lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${siteUrl}/gallery`, lastModified: now, changeFrequency: 'weekly', priority: 0.7 },
    { url: `${siteUrl}/contact`, lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${siteUrl}/faq`, lastModified: now, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${siteUrl}/discounts`, lastModified: now, changeFrequency: 'daily', priority: 0.7 },
    { url: `${siteUrl}/combo`, lastModified: now, changeFrequency: 'weekly', priority: 0.7 },
  ];

  const categoryRoutes = categories
    .filter((c) => c.slug)
    .map((c) => ({
      url: `${siteUrl}/category/${c.slug}`,
      lastModified: c.updatedAt || now,
      changeFrequency: 'daily',
      priority: 0.8,
    }));

  const productRoutes = products
    .filter((p) => p.slug)
    .map((p) => ({
      url: `${siteUrl}/product/${p.slug}`,
      lastModified: p.updatedAt || now,
      changeFrequency: 'weekly',
      priority: 0.8,
    }));

  return [...staticRoutes, ...categoryRoutes, ...productRoutes];
}
