'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';

/**
 * HeroSection — Strictly backend-driven 16:9 Hero Carousel with Left/Right Gap
 * and Rounded Corners. Banners are managed from Admin Panel -> Banners.
 * Uses the exact same 16:9 image with object-contain across desktop, tablet & mobile.
 */
export default function HeroSection({ banners = [] }) {
  const [index, setIndex] = useState(0);
  const count = banners?.length || 0;

  useEffect(() => {
    if (count < 2) return undefined;
    const t = setInterval(() => setIndex((i) => (i + 1) % count), 5500);
    return () => clearInterval(t);
  }, [count]);

  if (!count) return null;

  const current = banners[index] || banners[0];
  const isFirst = index === 0;
  const titleText = current.title || 'Varam House';
  const subtitleText = current.subtitle || 'Curated Fashion Boutique';
  const buttonText = current.buttonText || 'Explore Collections';
  const href = current.link || '/products';

  return (
    <section
      className="relative w-full bg-[#FFF8F1] px-3 sm:px-6 lg:px-8 pt-4 sm:pt-6 pb-5 sm:pb-7"
      aria-label="Varam House Hero Carousel"
    >
      <div className="relative max-w-[1400px] mx-auto w-full aspect-[16/8.1] rounded-xl sm:rounded-2xl overflow-hidden bg-[#211B1B] shadow-[0_18px_50px_-20px_rgba(33,27,27,0.35)] border border-[#D9BBA8]/45">
        <AnimatePresence mode="wait">
          <motion.div
            key={current._id}
            initial={{ opacity: 0.25 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0.25 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0 w-full h-full"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={current.image}
              alt={`${titleText} — Varam House`}
              loading={isFirst ? 'eager' : 'lazy'}
              className="absolute inset-0 w-full h-full object-cover object-center select-none"
            />
          </motion.div>
        </AnimatePresence>

        {/* Subtle gradient scrim for legible overlay text */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#211B1B]/72 via-[#211B1B]/28 to-transparent"
        />

        {/* Dynamic Admin-Controlled Banner Copy */}
        <div className="relative z-10 h-full pl-11 pr-6 sm:pl-16 sm:pr-12 md:pl-20 md:pr-16 lg:pl-24 flex items-center">
          <div className="w-[58%] sm:w-[54%] md:w-[48%] py-2 sm:py-6">
            <motion.p
              key={`sub-${current._id}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55 }}
              className="font-body text-[8px] sm:text-[11px] md:text-[12px] font-medium tracking-[0.22em] uppercase text-[#EFC0AB]"
            >
              Curated Fashion Boutique
            </motion.p>

            {isFirst ? (
              <motion.h1
                key={`title-${current._id}`}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.08 }}
                className="font-script text-[28px] sm:text-[54px] md:text-[70px] lg:text-[88px] leading-[0.98] text-[#F7D5C5] mt-1 sm:mt-2 drop-shadow-[0_2px_12px_rgba(0,0,0,0.3)]"
              >
                {titleText}
              </motion.h1>
            ) : (
              <motion.h2
                key={`title-${current._id}`}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.08 }}
                className="font-display text-[20px] sm:text-[42px] md:text-[56px] lg:text-[66px] leading-[1.06] text-[#FFF8F1] mt-1 sm:mt-2 drop-shadow-[0_2px_10px_rgba(0,0,0,0.3)]"
              >
                {titleText}
              </motion.h2>
            )}

            {subtitleText && (
              <motion.p
                key={`tag-${current._id}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.16 }}
                className="font-display italic text-[11px] sm:text-[21px] md:text-[26px] lg:text-[31px] leading-tight text-[#FFF8F1] mt-1 sm:mt-2.5"
              >
                {subtitleText}
              </motion.p>
            )}

            <div className="mt-2.5 sm:mt-6 md:mt-8 flex items-center gap-3 sm:gap-5">
              <Link
                href={href}
                className="font-body inline-flex items-center gap-1.5 sm:gap-2.5 px-3 sm:px-6 md:px-8 py-1.5 sm:py-3 md:py-3.5 bg-[#EFC0AB] hover:bg-[#FFF8F1] text-[#211B1B] text-[9px] sm:text-[12px] md:text-[12.5px] font-semibold tracking-[0.16em] uppercase rounded-[2px] transition-all duration-300 group"
              >
                <span>{buttonText}</span>
                <ArrowRight size={13} strokeWidth={1.7} className="hidden sm:block transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </div>
        </div>

        {/* Carousel Arrows & Indicators */}
        {count > 1 && (
          <>
            <button
              type="button"
              onClick={() => setIndex((i) => (i - 1 + count) % count)}
              aria-label="Previous slide"
              className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 z-20 w-7 h-7 sm:w-10 sm:h-10 rounded-full bg-[#211B1B]/60 hover:bg-[#EFC0AB] text-[#FFF8F1] hover:text-[#211B1B] border border-[#EFC0AB]/40 flex items-center justify-center transition-colors"
            >
              <ChevronLeft size={16} strokeWidth={1.6} />
            </button>
            <button
              type="button"
              onClick={() => setIndex((i) => (i + 1) % count)}
              aria-label="Next slide"
              className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 z-20 w-7 h-7 sm:w-10 sm:h-10 rounded-full bg-[#211B1B]/60 hover:bg-[#EFC0AB] text-[#FFF8F1] hover:text-[#211B1B] border border-[#EFC0AB]/40 flex items-center justify-center transition-colors"
            >
              <ChevronRight size={16} strokeWidth={1.6} />
            </button>

            <div className="absolute bottom-2.5 sm:bottom-5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2">
              {banners.map((b, i) => (
                <button
                  key={b._id}
                  type="button"
                  onClick={() => setIndex(i)}
                  aria-label={`Go to slide ${i + 1}`}
                  className="h-[3px] rounded-full transition-all duration-300"
                  style={{
                    width: i === index ? '28px' : '12px',
                    background: i === index ? '#EFC0AB' : 'rgba(255,248,241,0.55)',
                  }}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
