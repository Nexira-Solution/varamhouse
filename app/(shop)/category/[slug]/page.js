import Link from 'next/link';
import { notFound } from 'next/navigation';
import { unstable_cache } from 'next/cache';
import { ArrowLeft, ShoppingBag } from 'lucide-react';
import ProductCard from '@/components/ProductCard';
import CategoryFilters from '@/components/CategoryFilters';
import { FloralDivider } from '@/components/MotionPrimitives';
import { dbConnect } from '@/lib/mongodb';
import Product from '@/models/Product';
import Category from '@/models/Category';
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

const FLAG_QUERY = {
  bestseller: { isBestSeller: true },
  topseller: { isTopSeller: true },
  newarrival: { isActiveSeller: true },
};

function flagToSortValue(flag) {
  if (flag === 'bestseller') return 'bestselling';
  if (flag === 'newarrival') return 'newarrival';
  return 'newest';
}

function sortToApiSort(sort) {
  if (sort === 'newarrival') return 'newest';
  if (sort === 'bestselling') return 'popular';
  return SORT_MAP[sort] ? sort : 'newest';
}

const getCategoryPageData = unstable_cache(
  async (slug, apiSort, flag, page) => {
    await dbConnect();
    const category = await Category.findOne({ slug, isActive: true })
      .populate('parent', 'name slug')
      .lean();
    if (!category) return null;

    const subs = await Category.find({ parent: category._id, isActive: true })
      .select('name slug image')
      .lean();

    const categoryIds = [category._id, ...subs.map((s) => s._id)];
    const query = {
      isActive: true,
      category: { $in: categoryIds },
      ...(FLAG_QUERY[flag] || {}),
    };

    const [products, total] = await Promise.all([
      Product.find(query)
        .select({ slug: 1, name: 1, basePrice: 1, discount: 1, isActiveSeller: 1, variants: { $slice: 1 } })
        .sort({ ...SORT_MAP[apiSort], _id: -1 })
        .skip((page - 1) * PAGE_SIZE)
        .limit(PAGE_SIZE)
        .lean(),
      Product.countDocuments(query),
    ]);

    const plain = JSON.parse(JSON.stringify({ category, subs, products }));
    return {
      category: {
        name: plain.category.name,
        slug: plain.category.slug,
        description: plain.category.description || '',
        parent: plain.category.parent
          ? { name: plain.category.parent.name, slug: plain.category.parent.slug }
          : null,
      },
      subcategories: plain.subs,
      cards: plain.products.map(toCardProduct),
      total,
    };
  },
  ['category-page-v2'],
  { revalidate: 60, tags: ['products', 'categories'] }
);

function parseParams(sp) {
  const flag = FLAG_QUERY[sp?.flag] ? sp.flag : null;
  const sortValue = SORT_MAP[sp?.sort] ? sp.sort : flagToSortValue(flag);
  const page = Math.min(Math.max(parseInt(sp?.page, 10) || 1, 1), MAX_PAGE);
  return { flag, sortValue, apiSort: sortToApiSort(sortValue), page };
}

function buildHeading(flag, name) {
  const suffix = name ? ` in ${name}` : '';
  if (flag === 'bestseller') return `Best Sellers${suffix}`;
  if (flag === 'topseller') return `Top Sellers${suffix}`;
  if (flag === 'newarrival') return `New Arrivals${suffix}`;
  return name || 'Products';
}

export async function generateMetadata({ params, searchParams }) {
  const { slug } = await params;
  const sp = await searchParams;
  const { flag, apiSort, page } = parseParams(sp);
  const data = await getCategoryPageData(slug, apiSort, flag, page).catch(() => null);
  if (!data) return {};
  return {
    title: buildHeading(flag, data.category.name),
    description: data.category.description || undefined,
  };
}

export default async function CategoryPage({ params, searchParams }) {
  const { slug } = await params;
  const sp = await searchParams;
  const { flag, sortValue, apiSort, page } = parseParams(sp);

  const data = await getCategoryPageData(slug, apiSort, flag, page).catch(() => null);
  if (!data) notFound();

  const { category, subcategories, cards, total } = data;
  const heading = buildHeading(flag, category.name);
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  function pageHref(n) {
    const qs = new URLSearchParams();
    if (flag) qs.set('flag', flag);
    if (SORT_MAP[sp?.sort] && sp.sort !== 'newest') qs.set('sort', sp.sort);
    qs.set('page', String(n));
    return `/category/${slug}?${qs.toString()}`;
  }

  return (
    <div className="bg-[#FFF8F1] min-h-screen">
      {/* Category Header */}
      <section className="bg-[#FBE9DF]/65 border-b border-[#D9BBA8] py-14 sm:py-16">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8 text-center">
          {category.parent && (
            <Link
              href={`/category/${category.parent.slug}`}
              className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.2em] text-[#A77B68] hover:text-[#211B1B] mb-4 transition-colors"
            >
              <ArrowLeft size={12} /> {category.parent.name}
            </Link>
          )}
          <p className="vh-eyebrow">Curated Collection</p>
          <h1 className="font-display text-4xl sm:text-5xl text-[#211B1B] mt-2">{heading}</h1>
          {category.description && (
            <p className="text-sm text-[#79665D] max-w-xl mx-auto mt-3 leading-relaxed">
              {category.description}
            </p>
          )}
          <p className="text-xs text-[#79665D] mt-2 tracking-wide">
            {total} {total === 1 ? 'piece' : 'pieces'}
          </p>
          <FloralDivider className="mt-5" />
        </div>
      </section>

      <div className="max-w-[1360px] mx-auto px-5 sm:px-8 py-10 sm:py-12">
        {/* Subcategories */}
        {subcategories.length > 0 && (
          <div className="flex gap-5 overflow-x-auto no-scrollbar pb-4 mb-6">
            {subcategories.map((sub) => (
              <Link
                key={sub._id}
                href={`/category/${sub.slug}`}
                prefetch={false}
                className="flex-shrink-0 w-24 sm:w-28 flex flex-col items-center gap-2.5 group"
              >
                <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full overflow-hidden bg-[#FBE9DF] border border-[#D9BBA8] group-hover:border-[#A77B68] transition-colors">
                  {sub.image && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={sub.image}
                      alt={sub.name}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  )}
                </div>
                <span className="text-[11px] font-medium tracking-wider uppercase text-[#261E1C] text-center leading-tight group-hover:text-[#A77B68] transition-colors">
                  {sub.name}
                </span>
              </Link>
            ))}
          </div>
        )}

        <CategoryFilters sort={sortValue} />

        {cards.length === 0 ? (
          <div className="text-center py-24 bg-white border border-[#E8D6CB] rounded-[2px] mt-8">
            <ShoppingBag size={28} strokeWidth={1.3} className="mx-auto text-[#A77B68] mb-3" />
            <p className="font-display text-2xl text-[#261E1C]">No pieces in this collection yet</p>
            <p className="text-xs text-[#79665D] mt-2">New curated arrivals are added every week.</p>
            <Link href="/products" className="vh-btn-outline mt-6">
              Browse All Collections
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5 sm:gap-7 mt-8">
            {cards.map((p, i) => (
              <ProductCard key={p._id} product={p} priority={page === 1 && i < 4} />
            ))}
          </div>
        )}

        {totalPages > 1 && (
          <nav
            className="mt-14 pt-8 border-t border-[#E8D6CB] flex items-center justify-center gap-8 text-xs uppercase tracking-[0.2em]"
            aria-label="Pagination"
          >
            {page > 1 ? (
              <Link href={pageHref(page - 1)} prefetch={false} className="text-[#211B1B] hover:text-[#A77B68]">
                ← Previous
              </Link>
            ) : (
              <span className="text-[#D9BBA8]">← Previous</span>
            )}
            <span className="text-[#79665D]">
              Page {page} of {totalPages}
            </span>
            {page < totalPages ? (
              <Link href={pageHref(page + 1)} prefetch={false} className="text-[#211B1B] hover:text-[#A77B68]">
                Next →
              </Link>
            ) : (
              <span className="text-[#D9BBA8]">Next →</span>
            )}
          </nav>
        )}
      </div>
    </div>
  );
}
