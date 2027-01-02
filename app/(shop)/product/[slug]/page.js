import { cache } from 'react';
import { notFound } from 'next/navigation';
import { getProductPageData } from '@/lib/products';
import { toCardProduct } from '@/lib/cardProduct';
import ProductClient from './ProductClient';

export const revalidate = 60;

const getData = cache(getProductPageData);
const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://varamhouse.in').replace(/\/+$/, '');

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const data = await getData(slug).catch(() => null);
  if (!data?.product) return {};
  const p = data.product;
  const firstImage = p.variants?.[0]?.images?.[0];
  return {
    title: p.seoTitle || p.name,
    description: p.seoDescription || p.description?.slice(0, 160),
    alternates: { canonical: `/product/${slug}` },
    openGraph: {
      title: p.seoTitle || `${p.name} | Varam House`,
      description: p.seoDescription || p.description?.slice(0, 160),
      images: firstImage ? [firstImage] : ['/logo.png'],
      type: 'website',
    },
  };
}

export default async function Page({ params }) {
  const { slug } = await params;
  const data = await getData(slug).catch(() => null);
  if (!data?.product) notFound();

  const p = data.product;
  const firstVariant = p.variants?.[0];
  const price = firstVariant?.price || p.basePrice || 0;
  const images = (firstVariant?.images || []).map((img) =>
    /^https?:\/\//i.test(img) ? img : `${SITE_URL}${img.startsWith('/') ? '' : '/'}${img}`
  );
  const inStock = (firstVariant?.sizes || []).some((s) => (s.stock || 0) > 0) || (firstVariant?.commonStock || 0) > 0;

  // Product + BreadcrumbList structured data for search engines
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Product',
        name: p.name,
        description: p.description,
        sku: p.sku,
        image: images,
        brand: { '@type': 'Brand', name: 'Varam House' },
        offers: {
          '@type': 'Offer',
          url: `${SITE_URL}/product/${p.slug}`,
          priceCurrency: 'INR',
          price,
          availability: inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
        },
        ...(p.reviewCount > 0
          ? {
              aggregateRating: {
                '@type': 'AggregateRating',
                ratingValue: p.rating || 4.8,
                reviewCount: p.reviewCount,
              },
            }
          : {}),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
          { '@type': 'ListItem', position: 2, name: 'Collections', item: `${SITE_URL}/products` },
          ...(p.category?.slug
            ? [{ '@type': 'ListItem', position: 3, name: p.category.name, item: `${SITE_URL}/products?category=${p.category.slug}` }]
            : []),
          {
            '@type': 'ListItem',
            position: p.category?.slug ? 4 : 3,
            name: p.name,
            item: `${SITE_URL}/product/${p.slug}`,
          },
        ],
      },
    ],
  };

  const trimmed = { ...data, related: (data.related || []).map(toCardProduct) };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
      <ProductClient data={trimmed} />
    </>
  );
}
