import Link from 'next/link';
import Image from 'next/image';
import { unstable_cache } from 'next/cache';
import { ArrowRight, X } from 'lucide-react';
import ProductCard from '@/components/ProductCard';
import Filters from '@/components/Filters';
import { FloralDivider } from '@/components/MotionPrimitives';
import { dbConnect } from '@/lib/mongodb';
import Product from '@/models/Product';
import Category from '@/models/Category';
import Banner from '@/models/Banner';
import { toCardProduct } from '@/lib/cardProduct';

const PAGE_SIZE = 24;
const MAX_PAGE = 100;

const SORT_MAP = {
  newest: { createdAt: -1 },
  priceLow: { basePrice: 1 },
  priceHigh: { basePrice: -1 },
  popular: { soldCount: -1 },
  rating: { rating: -1 },
};

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const getCatalogData = unstable_cache(
  async (sort, page, categorySlug, searchQuery) => {
    await dbConnect();
    const [categories, banners] = await Promise.all([
      Category.find({ isActive: true, parent: null })
        .sort({ sortOrder: 1, name: 1 })
        .select('name slug description')
        .lean(),
      Banner.find({ isActive: true }).sort({ sortOrder: 1 }).lean(),
    ]);

    let activeCategory = null;
    const query = { isActive: true };

    if (categorySlug) {
      const found = await Category.findOne({ slug: categorySlug, isActive: true }).lean();
      if (found) {
        activeCategory = found;
        const subs = await Category.find({ parent: found._id, isActive: true }).select('_id').lean();
        query.category = { $in: [found._id, ...subs.map((s) => s._id)] };
      }
    }

    if (searchQuery) {
      const rx = new RegExp(escapeRegex(searchQuery), 'i');
      query.$or = [
        { name: rx },
        { description: rx },
        { fabric: rx },
        { tags: rx },
      ];
    }

    const sortStage = { ...SORT_MAP[sort], _id: -1 };

    const [products, total, allCount] = await Promise.all([
      Product.find(query)
        .select({
          slug: 1,
          name: 1,
          basePrice: 1,
          discount: 1,
          isActiveSeller: 1,
          optionGroups: 1,
          variants: { $slice: 2 },
        })
        .sort(sortStage)
        .skip((page - 1) * PAGE_SIZE)
        .limit(PAGE_SIZE)
        .lean(),
      Product.countDocuments(query),
      Product.countDocuments({ isActive: true }),
    ]);

    // Pull all active promotional banners intended for All Products (new launches, max discounts, combos, offers, or products links)
    const promoBanners = banners.filter(
      (b) =>
        typeof b.link === 'string' &&
        (b.link.includes('/discounts') ||
          b.link.includes('/combo') ||
          b.link.includes('/product') ||
          b.link.includes('/category'))
    );

    return {
      cards: JSON.parse(JSON.stringify(products)).map(toCardProduct),
      total,
      allCount,
      activeCategory: activeCategory ? JSON.parse(JSON.stringify(activeCategory)) : null,
      categories: JSON.parse(JSON.stringify(categories)),
      promoBanners: JSON.parse(JSON.stringify(promoBanners.length ? promoBanners : banners.slice(0, 1))),
    };
  },
  ['products-list-v5'],
  { revalidate: 30, tags: ['products', 'categories', 'banners'] }
);

export async function generateMetadata({ searchParams }) {
  const sp = await searchParams;
  const q = typeof sp?.q === 'string' ? sp.q.trim() : '';
  const cat = sp?.category;
  if (q) {
    return {
      title: `Search: ${q}`,
      description: `Browse ${q} pieces curated by Varam House.`,
    };
  }
  if (cat) {
    const label = cat.replace(/-/g, ' ').replace(/\b\w/g, (m) => m.toUpperCase());
    return {
      title: `${label} Collection`,
      description: `Shop curated ${label.toLowerCase()} at Varam House — premium Indian ethnic wear & fashion boutique.`,
      alternates: { canonical: `/products?category=${encodeURIComponent(cat)}` },
    };
  }
  return {
    title: 'All Collections — Sarees, Kurtis, Dresses & More',
    description:
      'Explore the complete Varam House boutique collection of sarees, kurtis, dresses, ethnic wear, fusion wear, and handcrafted accessories.',
    alternates: { canonical: '/products' },
  };
}

export default async function ProductsPage({ searchParams }) {
  const sp = await searchParams;
  const sort = SORT_MAP[sp?.sort] ? sp.sort : 'newest';
  const categorySlug = typeof sp?.category === 'string' ? sp.category.trim().toLowerCase() : '';
  const searchQuery = typeof sp?.q === 'string' ? sp.q.trim() : '';
  const page = Math.min(Math.max(parseInt(sp?.page, 10) || 1, 1), MAX_PAGE);

  let cards = [];
  let total = 0;
  let allCount = 0;
  let activeCategory = null;
  let categories = [];
  let promoBanners = [];

  try {
    ({ cards, total, allCount, activeCategory, categories, promoBanners } = await getCatalogData(
      sort,
      page,
      categorySlug,
      searchQuery
    ));
  } catch {}

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const pageHref = (n) => {
    const qs = new URLSearchParams();
    if (categorySlug) qs.set('category', categorySlug);
    if (searchQuery) qs.set('q', searchQuery);
    qs.set('sort', sort);
    qs.set('page', String(n));
    return `/products?${qs.toString()}`;
  };

  const firstBatch = cards.slice(0, 8);
  const remainingBatch = cards.slice(8);

  return (
    <div className="bg-[#FFF8F1] min-h-screen font-body">
      {/* Editorial Header */}
      <section className="bg-[#211B1B] text-[#FFF8F1] py-14 sm:py-20 border-b border-[#EFC0AB]/20">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8 text-center">
          <p className="text-xs font-medium tracking-[0.24em] uppercase text-[#EFC0AB]">
            {searchQuery ? 'Search Results' : 'Varam House Boutique'}
          </p>
          <h1 className="font-display text-4xl sm:text-6xl text-[#FFF8F1] mt-3">
            {searchQuery
              ? `“${searchQuery}”`
              : activeCategory
                ? activeCategory.name
                : 'All Collections'}
          </h1>
          <p className="text-sm sm:text-base text-[#E8C8B4]/88 mt-2.5 max-w-xl mx-auto">
            {searchQuery
              ? `Showing ${total} matching ${total === 1 ? 'piece' : 'pieces'}`
              : activeCategory?.description
                ? activeCategory.description
                : `Discover your style across ${total} curated ${total === 1 ? 'piece' : 'pieces'}`}
          </p>
          <FloralDivider tone="dark" className="mt-5" />
        </div>
      </section>

      <div className="max-w-[1400px] mx-auto px-5 sm:px-8 py-10 sm:py-14">
        {/* Active Search Chip */}
        {searchQuery && (
          <div className="mb-6 flex items-center gap-3">
            <span className="inline-flex items-center gap-2 px-4 py-2 bg-[#FBE9DF] border border-[#D9BBA8] rounded-full text-xs text-[#211B1B]">
              Filtered by: <strong>{searchQuery}</strong>
              <Link
                href={categorySlug ? `/products?category=${encodeURIComponent(categorySlug)}` : '/products'}
                aria-label="Clear search filter"
                className="text-[#79665D] hover:text-[#211B1B]"
              >
                <X size={13} />
              </Link>
            </span>
          </div>
        )}

        {/* Mobile Horizontal Category Filter Pills */}
        {categories.length > 0 && (
          <div className="lg:hidden flex gap-2.5 overflow-x-auto no-scrollbar pb-4 mb-4">
            <Link
              href="/products"
              className={`shrink-0 px-4 py-2 text-xs uppercase tracking-[0.14em] rounded-[2px] border transition-colors ${
                !categorySlug && !searchQuery
                  ? 'bg-[#211B1B] text-[#FFF8F1] border-[#211B1B]'
                  : 'bg-white text-[#79665D] border-[#D9BBA8]'
              }`}
            >
              All ({allCount})
            </Link>
            {categories.map((c) => {
              const isSelected = categorySlug === c.slug;
              return (
                <Link
                  key={c._id}
                  href={`/products?category=${encodeURIComponent(c.slug)}`}
                  className={`shrink-0 px-4 py-2 text-xs uppercase tracking-[0.14em] rounded-[2px] border transition-colors ${
                    isSelected
                      ? 'bg-[#211B1B] text-[#FFF8F1] border-[#211B1B]'
                      : 'bg-white text-[#79665D] border-[#D9BBA8]'
                  }`}
                >
                  {c.name}
                </Link>
              );
            })}
          </div>
        )}

        <div className="grid lg:grid-cols-12 gap-8 xl:gap-10 items-start">
          {/* Desktop Sidebar Filters */}
          <aside className="hidden lg:block lg:col-span-3 xl:col-span-2 lg:sticky lg:top-28 space-y-6">
            <div className="bg-white border border-[#E8D6CB] p-5 rounded-[4px]">
              <p className="vh-eyebrow text-[11px] mb-4">Categories</p>
              <ul className="space-y-2 text-[14px]">
                <li>
                  <Link
                    href="/products"
                    className={`flex items-center justify-between py-1.5 border-b border-[#E8D6CB] transition-colors ${
                      !categorySlug && !searchQuery ? 'text-[#211B1B] font-semibold' : 'text-[#79665D] hover:text-[#211B1B]'
                    }`}
                  >
                    <span>All Collections</span>
                    <span className="text-xs text-[#A77B68]">{allCount}</span>
                  </Link>
                </li>
                {categories.map((c) => {
                  const isSelected = categorySlug === c.slug;
                  return (
                    <li key={c._id}>
                      <Link
                        href={`/products?category=${encodeURIComponent(c.slug)}`}
                        className={`flex items-center justify-between py-1 transition-colors ${
                          isSelected
                            ? 'text-[#A77B68] font-semibold'
                            : 'text-[#79665D] hover:text-[#211B1B]'
                        }`}
                      >
                        <span>{c.name}</span>
                        <ArrowRight size={12} className={isSelected ? 'text-[#A77B68]' : 'opacity-35'} />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="bg-[#FBE9DF] border border-[#D9BBA8] p-5 rounded-[4px] text-center">
              <p className="vh-eyebrow text-[11px]">Curated Sets</p>
              <p className="font-display text-2xl text-[#211B1B] mt-2">Offers &amp; Combos</p>
              <div className="mt-4 flex flex-col gap-2">
                <Link href="/discounts" className="vh-btn-primary py-2.5 px-3 text-[11px]">
                  Seasonal Offers
                </Link>
                <Link href="/combo" className="vh-btn-outline py-2.5 px-3 text-[11px] bg-[#FFF8F1]">
                  View Combos
                </Link>
              </div>
            </div>
          </aside>

          {/* Uniform 4-Per-Row Product Grid + Backend Horizontal Banner */}
          <div className="lg:col-span-9 xl:col-span-10">
            <Filters sort={sort} />

            {cards.length === 0 ? (
              <div className="py-24 text-center border border-[#E8D6CB] bg-white mt-8 rounded-[4px]">
                <p className="font-display text-3xl text-[#261E1C]">
                  {searchQuery ? `No pieces matched “${searchQuery}”` : 'No pieces found in this selection'}
                </p>
                <p className="text-sm text-[#79665D] mt-2">
                  Try another search keyword or explore all collections.
                </p>
                <Link href="/products" className="vh-btn-outline mt-6">
                  View All Collections
                </Link>
              </div>
            ) : (
              <div className="mt-8 space-y-12">
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5 sm:gap-6">
                  {firstBatch.map((p, i) => (
                    <ProductCard key={p._id} product={p} priority={i < 4} />
                  ))}
                </div>

                {remainingBatch.length > 0 && promoBanners.length > 0 && (
                  <div className="space-y-6">
                    {promoBanners.slice(0, 2).map((b) => (
                      <Link
                        key={b._id}
                        href={b.link || '/products'}
                        className="group relative block overflow-hidden rounded-xl sm:rounded-2xl border border-[#D9BBA8]/55 bg-[#211B1B] aspect-video max-h-[340px] w-full shadow-soft"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={b.image}
                          alt={b.title || 'Varam House Offer Banner'}
                          loading="lazy"
                          className="absolute inset-0 w-full h-full object-contain object-center transition-transform duration-700 group-hover:scale-[1.02]"
                        />
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#211B1B]/82 via-[#211B1B]/38 to-transparent" />
                        <div className="relative z-10 h-full p-5 sm:p-10 md:p-12 max-w-lg flex flex-col justify-center">
                          <p className="text-[9px] sm:text-xs tracking-[0.22em] uppercase text-[#EFC0AB]">
                            Special Edit
                          </p>
                          <h2 className="font-display text-xl sm:text-4xl text-[#FFF8F1] mt-1 sm:mt-2 leading-tight">
                            {b.title || 'Featured Offer'}
                          </h2>
                          {b.subtitle && (
                            <p className="hidden sm:block text-sm text-[#FFF8F1]/85 mt-2 line-clamp-2">
                              {b.subtitle}
                            </p>
                          )}
                          <span className="inline-flex items-center gap-1.5 sm:gap-2 mt-2.5 sm:mt-5 px-3 sm:px-6 py-1.5 sm:py-2.5 bg-[#EFC0AB] group-hover:bg-[#FFF8F1] text-[#211B1B] text-[9.5px] sm:text-xs font-semibold uppercase tracking-[0.16em] rounded-[2px] w-fit transition-colors">
                            {b.buttonText || 'Explore Now'} <ArrowRight size={13} />
                          </span>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}

                {remainingBatch.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5 sm:gap-6">
                    {remainingBatch.map((p) => (
                      <ProductCard key={p._id} product={p} />
                    ))}
                  </div>
                )}
              </div>
            )}

            {totalPages > 1 && (
              <nav
                className="mt-16 pt-8 border-t border-[#E8D6CB] flex items-center justify-center gap-8 text-xs uppercase tracking-[0.2em]"
                aria-label="Pagination"
              >
                {page > 1 ? (
                  <Link href={pageHref(page - 1)} prefetch={false} className="text-[#211B1B] hover:text-[#A77B68] transition-colors">
                    ← Previous
                  </Link>
                ) : (
                  <span className="text-[#D9BBA8]">← Previous</span>
                )}
                <span className="text-[#79665D]">
                  Page {page} of {totalPages}
                </span>
                {page < totalPages ? (
                  <Link href={pageHref(page + 1)} prefetch={false} className="text-[#211B1B] hover:text-[#A77B68] transition-colors">
                    Next →
                  </Link>
                ) : (
                  <span className="text-[#D9BBA8]">Next →</span>
                )}
              </nav>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
