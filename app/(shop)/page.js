import { dbConnect } from '@/lib/mongodb';
import Banner from '@/models/Banner';
import Product from '@/models/Product';
import Review from '@/models/Review';
import Combo from '@/models/Combo';
import Category from '@/models/Category';
import Settings from '@/models/Settings';
import Reel from '@/models/Reel';
import HeroSection from '@/components/HeroSection';
import HomeShowcase from '@/components/HomeShowcase';
import ReviewSection from '@/components/ReviewSection';
import LiveSection from '@/components/LiveSection';
import ReelsSection from '@/components/ReelsSection';
import { toCardProduct } from '@/lib/cardProduct';
import { liveDiscountQuery } from '@/lib/discount';

export const revalidate = 30;

export const metadata = {
  title: 'Varam House | Premium Ethnic Wear & Fashion Boutique',
  description:
    'Discover elegant sarees, kurtis, ethnic wear, dresses and accessories at Varam House, Chennai. Explore timeless Indian fashion and curated boutique collections.',
  alternates: { canonical: '/' },
};

async function getData() {
  try {
    await dbConnect();
    const [
      banners,
      newArrivals,
      discountProducts,
      reviews,
      combos,
      categories,
      reels,
      settings,
    ] = await Promise.all([
      Banner.find({ isActive: true }).sort({ sortOrder: 1 }).lean(),
      Product.find({ isActive: true, isActiveSeller: true })
        .sort({ createdAt: -1 })
        .limit(12)
        .lean(),
      Product.find({ isActive: true, ...liveDiscountQuery() })
        .sort({ createdAt: -1 })
        .limit(4)
        .lean(),
      Review.find({ isApproved: true, isFeatured: true })
        .populate('product', 'name')
        .limit(6)
        .lean(),
      Combo.find({ isActive: true }).limit(6).lean(),
      Category.find({ isActive: true, parent: null })
        .sort({ sortOrder: 1, name: 1 })
        .limit(12)
        .lean(),
      Reel.find({ isActive: true })
        .sort({ createdAt: -1 })
        .populate('product', 'name slug')
        .limit(10)
        .lean(),
      Settings.findOne({ key: 'global' }).select('liveStreams instagram').lean(),
    ]);

    return JSON.parse(
      JSON.stringify({
        banners,
        newArrivals,
        discountProducts,
        reviews,
        combos,
        categories,
        reels,
        liveStreams: settings?.liveStreams || null,
        instagram: settings?.instagram || null,
      })
    );
  } catch {
    return {
      banners: [],
      newArrivals: [],
      discountProducts: [],
      reviews: [],
      combos: [],
      categories: [],
      reels: [],
      liveStreams: null,
      instagram: null,
    };
  }
}

export default async function HomePage() {
  const {
    banners,
    newArrivals,
    discountProducts,
    reviews,
    combos,
    categories,
    reels,
    liveStreams,
    instagram,
  } = await getData();

  const heroBanners = banners.filter((b) => !(typeof b.link === 'string' && b.link.trim() === '/about'));
  const storyBanner = banners.find((b) => typeof b.link === 'string' && b.link.trim() === '/about') || null;

  return (
    <div className="overflow-x-hidden bg-[#FFF8F1]">
      <HeroSection banners={heroBanners.length ? heroBanners : banners} />

      <HomeShowcase
        categories={categories}
        newArrivals={newArrivals.map((p) => toCardProduct(p))}
        discountProducts={discountProducts.map((p) => toCardProduct(p, { discount: true }))}
        combos={combos}
        storyBanner={storyBanner}
        instagram={instagram}
      />

      <LiveSection streams={liveStreams} />
      <ReviewSection reviews={reviews} />
      <ReelsSection reels={reels} instagram={instagram} />
    </div>
  );
}
