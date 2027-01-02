'use client';

import { useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, ChevronLeft, ChevronRight, Instagram, Tag } from 'lucide-react';
import ProductCard from './ProductCard';
import CategoryMarquee from './CategoryMarquee';
import { Reveal, StaggerReveal, FloralDivider } from './MotionPrimitives';
import { formatINR } from '@/lib/utils';

const DEFAULT_CATEGORIES = [
  { name: 'Sarees', slug: 'sarees', image: '/images/products/kanjivaram-peach.jpg' },
  { name: 'Dresses', slug: 'dresses', image: '/images/brand-story.jpg' },
  { name: 'Kurtis', slug: 'kurtis', image: '/images/products/kurti-champagne.jpg' },
  { name: 'Ethnic Wear', slug: 'ethnic-wear', image: '/images/about-boutique.jpg' },
  { name: 'Fusion Wear', slug: 'fusion-wear', image: '/images/products/fusion-cape-coord.jpg' },
  { name: 'Accessories', slug: 'accessories', image: '/images/journal-3.jpg' },
];

const FALLBACK_IMAGES = [
  '/images/products/kanjivaram-peach.jpg',
  '/images/brand-story.jpg',
  '/images/products/kurti-champagne.jpg',
  '/images/about-boutique.jpg',
  '/images/products/fusion-cape-coord.jpg',
  '/images/journal-3.jpg',
];

const JOURNAL_ITEMS = [
  { src: '/images/journal-1.jpg', caption: 'Hand-Embroidered Zari Detail', tag: 'Craftsmanship' },
  { src: '/images/journal-2.jpg', caption: 'Ivory Everyday Elegance', tag: 'Lookbook' },
  { src: '/images/journal-3.jpg', caption: 'Curated Heirloom Accents', tag: 'Styling' },
  { src: '/images/journal-4.jpg', caption: 'Soft Champagne Tissue Silk', tag: 'Editorial' },
];

export default function HomeShowcase({
  categories = [],
  newArrivals = [],
  discountProducts = [],
  combos = [],
  storyBanner = null,
  instagram,
}) {
  const carouselRef = useRef(null);

  const navCategories =
    categories.length > 0
      ? categories.slice(0, 8).map((c) => ({
          name: c.name,
          slug: c.slug,
          image: c.image || null,
        }))
      : DEFAULT_CATEGORIES;

  const collectionCards =
    categories.length >= 3
      ? categories.slice(0, 6).map((c, idx) => ({
          id: c._id,
          name: c.name,
          href: `/products?category=${encodeURIComponent(c.slug)}`,
          image: c.image || FALLBACK_IMAGES[idx % FALLBACK_IMAGES.length],
        }))
      : DEFAULT_CATEGORIES.map((c, idx) => ({
          id: c.slug || idx,
          name: c.name,
          href: `/products?category=${encodeURIComponent(c.slug)}`,
          image: c.image,
        }));

  const scrollCarousel = (dir) => {
    const el = carouselRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth, behavior: 'smooth' });
  };

  return (
    <>
      {/* 1. Auto-scrolling, draggable, hover-pausable Category Strip */}
      <CategoryMarquee categories={navCategories} />

      {/* 2. Our Collections — Six Refined Editorial Cards + View All Collections CTA */}
      <section className="py-16 sm:py-24 bg-[#FFF8F1]">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8">
          <div className="text-center mb-12 sm:mb-14">
            <p className="vh-eyebrow font-body">Curated Range</p>
            <h2 className="font-display text-4xl sm:text-5xl text-[#211B1B] mt-2">
              Our Collections
            </h2>
            <p className="font-body text-sm sm:text-base text-[#79665D] mt-2.5">
              Explore our exclusive range woven for modern grace
            </p>
            <FloralDivider className="mt-5" />
          </div>

          <StaggerReveal className="grid grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-7">
            {collectionCards.map((col) => (
              <Link
                key={col.id}
                href={col.href}
                data-reveal="collection"
                className="group relative aspect-[3/4] overflow-hidden rounded-[4px] border border-[#D9BBA8] bg-[#211B1B] block"
              >
                <Image
                  src={col.image}
                  alt={`${col.name} collection at Varam House`}
                  fill
                  sizes="(max-width: 1024px) 50vw, 33vw"
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#211B1B]/82 via-[#211B1B]/18 to-transparent transition-opacity duration-500" />
                <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7 flex flex-col items-start">
                  <h3 className="font-display text-2xl sm:text-3xl text-[#FFF8F1] tracking-wide transition-transform duration-500 group-hover:-translate-y-1">
                    {col.name}
                  </h3>
                  <span className="font-body mt-2 inline-flex items-center gap-1.5 text-[12px] font-medium tracking-[0.18em] uppercase text-[#EFC0AB] border-b border-[#EFC0AB]/50 pb-0.5 transition-all duration-300 group-hover:gap-2.5">
                    Explore <ArrowRight size={13} strokeWidth={1.6} />
                  </span>
                </div>
              </Link>
            ))}
          </StaggerReveal>

          <div className="text-center mt-12">
            <Link href="/products" className="vh-btn-primary font-body">
              View All Collections <ArrowRight size={14} strokeWidth={1.6} />
            </Link>
          </div>
        </div>
      </section>

      {/* 3. Seasonal Offers (Admin live discounts) */}
      {discountProducts.length > 0 && (
        <section className="py-16 sm:py-24 bg-[#211B1B] text-[#FFF8F1]">
          <div className="max-w-[1360px] mx-auto px-5 sm:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
              <div>
                <p className="font-body inline-flex items-center gap-2 text-xs font-medium tracking-[0.2em] uppercase text-[#EFC0AB]">
                  <Tag size={13} /> Limited Privilege
                </p>
                <h2 className="font-display text-4xl sm:text-5xl text-[#FFF8F1] mt-2">
                  Seasonal Offers
                </h2>
              </div>
              <Link href="/discounts" className="vh-btn-peach font-body">
                View All Offers <ArrowRight size={14} />
              </Link>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-7">
              {discountProducts.map((p) => (
                <div key={p._id} className="bg-[#FFF8F1] p-2.5 sm:p-3 rounded-[4px] border border-[#EFC0AB]/25">
                  <ProductCard product={p} />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 4. Just Arrived — Horizontal Carousel */}
      {newArrivals.length > 0 && (
        <section className="py-16 sm:py-24 bg-[#FBE9DF]/38 border-t border-[#E8D6CB]">
          <div className="max-w-[1360px] mx-auto px-5 sm:px-8">
            <div className="flex items-end justify-between gap-4 mb-10">
              <div>
                <p className="vh-eyebrow font-body">New Season</p>
                <h2 className="font-display text-4xl sm:text-5xl text-[#211B1B] mt-2">
                  Just Arrived
                </h2>
              </div>
              <div className="hidden sm:flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => scrollCarousel(-1)}
                  aria-label="Scroll left"
                  className="w-10 h-10 rounded-full border border-[#D9BBA8] hover:bg-[#211B1B] hover:border-[#211B1B] hover:text-[#FFF8F1] text-[#261E1C] flex items-center justify-center transition-colors"
                >
                  <ChevronLeft size={16} strokeWidth={1.5} />
                </button>
                <button
                  type="button"
                  onClick={() => scrollCarousel(1)}
                  aria-label="Scroll right"
                  className="w-10 h-10 rounded-full border border-[#D9BBA8] hover:bg-[#211B1B] hover:border-[#211B1B] hover:text-[#FFF8F1] text-[#261E1C] flex items-center justify-center transition-colors"
                >
                  <ChevronRight size={16} strokeWidth={1.5} />
                </button>
              </div>
            </div>

            <div
              ref={carouselRef}
              className="flex gap-5 sm:gap-6 lg:gap-7 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-2"
            >
              {newArrivals.map((p) => (
                <div
                  key={p._id}
                  className="shrink-0 snap-start w-[calc((100%-1.25rem)/2)] sm:w-[calc((100%-3rem)/3)] lg:w-[calc((100%-5.25rem)/4)]"
                >
                  <ProductCard product={p} />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 5. Combo Offers */}
      {combos.length > 0 && (
        <section className="py-20 bg-[#FFF8F1] border-t border-[#E8D6CB]">
          <div className="max-w-[1320px] mx-auto px-5 sm:px-8">
            <div className="text-center mb-12">
              <p className="vh-eyebrow font-body">Curated Sets</p>
              <h2 className="font-display text-4xl sm:text-5xl text-[#211B1B] mt-2">
                Boutique Combo Edits
              </h2>
              <FloralDivider className="mt-4" />
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-7">
              {combos.map((c) => {
                const isColorPack = c.type === 'color-pack';
                const cheapestPack =
                  isColorPack && c.packOptions?.length
                    ? c.packOptions.reduce((min, p) => (p.price < min.price ? p : min), c.packOptions[0])
                    : null;
                const cover = c.images?.[0] || c.image || '/placeholder.png';
                const displayPrice = isColorPack ? cheapestPack?.price ?? 0 : c.comboPrice;
                const displayOriginal = isColorPack ? cheapestPack?.originalPrice ?? 0 : c.originalPrice;
                const savings = displayOriginal > displayPrice ? displayOriginal - displayPrice : 0;
                const pct = displayOriginal > 0 ? Math.round((savings / displayOriginal) * 100) : 0;

                return (
                  <Link
                    key={c._id}
                    href={`/combo/${c.slug}`}
                    className="group bg-white border border-[#E8D6CB] rounded-[4px] overflow-hidden hover:border-[#A77B68] transition-all shadow-card hover:shadow-soft"
                  >
                    <div className="relative aspect-[4/5] overflow-hidden bg-[#FBE9DF]">
                      <Image
                        src={cover}
                        alt={c.name}
                        fill
                        sizes="(max-width: 1024px) 50vw, 33vw"
                        className="object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                      {pct > 0 && (
                        <span className="font-body absolute top-3 left-3 px-2.5 py-1 bg-[#EFC0AB] text-[#211B1B] text-[11px] font-semibold tracking-[0.14em] uppercase rounded-[2px]">
                          Save {pct}%
                        </span>
                      )}
                    </div>
                    <div className="p-4 sm:p-5 border-t border-[#E8D6CB]">
                      <p className="font-body text-[15.5px] font-medium text-[#261E1C] line-clamp-1">{c.name}</p>
                      <div className="font-body flex items-baseline gap-2.5 mt-1.5">
                        <span className="text-[15px] font-medium text-[#211B1B]">
                          {isColorPack ? 'From ' : ''}
                          {formatINR(displayPrice)}
                        </span>
                        {savings > 0 && (
                          <span className="text-sm line-through text-[#79665D]/70">
                            {formatINR(displayOriginal)}
                          </span>
                        )}
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
            <div className="text-center mt-10">
              <Link href="/combo" className="vh-btn-outline font-body">
                Explore All Combos <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* 6. Backend-Controlled Brand Story Banner (same rounded 16:9 hero style on desktop & mobile) */}
      {storyBanner && (
        <section className="w-full bg-[#FFF8F1] px-3 sm:px-6 lg:px-8 py-10 sm:py-16">
          <Link
            href={storyBanner.link || '/about'}
            className="group relative block max-w-[1400px] mx-auto w-full aspect-video rounded-xl sm:rounded-2xl overflow-hidden bg-[#211B1B] shadow-[0_18px_50px_-20px_rgba(33,27,27,0.35)] border border-[#D9BBA8]/45"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={storyBanner.image}
              alt={storyBanner.title || 'Varam House Story'}
              loading="lazy"
              className="absolute inset-0 w-full h-full object-contain object-center select-none transition-transform duration-700 group-hover:scale-[1.02]"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#211B1B]/78 via-[#211B1B]/35 to-transparent" />
            <div className="relative z-10 h-full px-5 sm:px-10 md:px-14 lg:px-16 flex items-center">
              <div className="w-[62%] sm:w-[54%] md:w-[48%] py-2 sm:py-6">
                <p className="font-body text-[8px] sm:text-[11px] md:text-xs font-medium tracking-[0.24em] uppercase text-[#EFC0AB]">
                  Our Philosophy
                </p>
                <h2 className="font-display text-[20px] sm:text-[42px] md:text-[54px] lg:text-[62px] leading-[1.06] text-[#FFF8F1] mt-1 sm:mt-2.5 drop-shadow-[0_2px_10px_rgba(0,0,0,0.28)]">
                  {storyBanner.title || 'Tradition, Reimagined'}
                </h2>
                {storyBanner.subtitle && (
                  <p className="hidden sm:block font-body mt-2.5 md:mt-3.5 text-[12.5px] md:text-[14.5px] lg:text-[15.5px] leading-relaxed text-[#FFF8F1]/88 max-w-[44ch]">
                    {storyBanner.subtitle}
                  </p>
                )}
                <span className="font-body inline-flex items-center gap-1.5 sm:gap-2.5 mt-3 sm:mt-6 md:mt-8 px-3 sm:px-6 md:px-8 py-1.5 sm:py-3 md:py-3.5 bg-[#EFC0AB] group-hover:bg-[#FFF8F1] text-[#211B1B] text-[9px] sm:text-[12px] font-semibold tracking-[0.16em] uppercase rounded-[2px] transition-colors">
                  <span>{storyBanner.buttonText || 'Discover Our Story'}</span>
                  <ArrowRight size={13} strokeWidth={1.7} className="hidden sm:block" />
                </span>
              </div>
            </div>
          </Link>
        </section>
      )}

      {/* 7. The Varam House Journal */}
      <section className="py-16 sm:py-24 bg-[#FFF8F1]">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <p className="vh-eyebrow font-body">Editorial Lookbook</p>
              <h2 className="font-display text-4xl sm:text-5xl text-[#211B1B] mt-2">
                The Varam House Journal
              </h2>
              <p className="font-body text-sm sm:text-base text-[#79665D] mt-2">
                A closer look at elegance, craft, and silhouette
              </p>
            </div>
            <div className="flex items-center gap-5">
              {instagram && (
                <a
                  href={instagram}
                  target="_blank"
                  rel="noreferrer"
                  className="font-body inline-flex items-center gap-2 text-xs font-medium tracking-[0.16em] uppercase text-[#79665D] hover:text-[#211B1B] transition-colors"
                >
                  <Instagram size={14} strokeWidth={1.5} /> Instagram
                </a>
              )}
              <Link
                href="/gallery"
                className="font-body inline-flex items-center gap-2 text-xs font-medium tracking-[0.16em] uppercase text-[#211B1B] hover:text-[#A77B68] border-b border-[#D9BBA8] pb-1 transition-colors"
              >
                Full Gallery <ArrowRight size={13} />
              </Link>
            </div>
          </div>

          <StaggerReveal className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 items-start">
            {JOURNAL_ITEMS.map((item, idx) => (
              <Link
                key={item.src}
                href="/gallery"
                data-reveal="journal"
                className={`group relative overflow-hidden rounded-[4px] border border-[#D9BBA8] bg-[#FBE9DF] block ${
                  idx % 2 === 1 ? 'lg:mt-10' : ''
                }`}
              >
                <div className="relative aspect-[3/4] overflow-hidden">
                  <Image
                    src={item.src}
                    alt={item.caption}
                    fill
                    sizes="(max-width: 1024px) 50vw, 25vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-[#211B1B]/0 group-hover:bg-[#211B1B]/42 transition-colors duration-500 flex flex-col justify-end p-5">
                    <span className="font-body text-[11px] uppercase tracking-[0.2em] text-[#EFC0AB] opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
                      {item.tag}
                    </span>
                    <p className="font-display text-xl text-[#FFF8F1] opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 delay-75">
                      {item.caption}
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </StaggerReveal>
        </div>
      </section>
    </>
  );
}
