'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function BannerCarousel({ banners }) {
  const [index, setIndex] = useState(0);
  const [seen, setSeen] = useState(() => new Set([0]));
  const count = banners?.length || 0;

  useEffect(() => {
    if (count < 2) return undefined;
    const t = setInterval(() => setIndex((i) => (i + 1) % count), 5000);
    return () => clearInterval(t);
  }, [count]);

  useEffect(() => {
    if (!count) return;
    setSeen((prev) => {
      const next = new Set(prev);
      next.add(index);
      next.add((index + 1) % count);
      return next;
    });
  }, [index, count]);

  if (!count) return null;

  return (
    <section className="max-w-[1380px] mx-auto px-4 sm:px-8 py-10 sm:py-14">
      <div className="relative w-full overflow-hidden rounded-[2px] border border-[#D9BBA8] bg-[#211B1B] shadow-luxe">
        <div className="relative w-full aspect-[16/7] sm:aspect-[2.3/1]">
          {banners.map((b, i) => {
            const isActive = i === index;
            const shouldLoad = isActive || seen.has(i);
            return (
              <Link
                key={b._id}
                href={b.link || '#'}
                className={`absolute inset-0 transition-opacity duration-700 ${
                  isActive ? 'opacity-100' : 'opacity-0 pointer-events-none'
                } ${!b.link ? 'pointer-events-none' : ''}`}
                aria-hidden={!isActive}
              >
                {shouldLoad && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={b.image}
                    alt={b.title || 'Varam House Seasonal Banner'}
                    loading={i === 0 ? 'eager' : 'lazy'}
                    className="w-full h-full object-cover object-center"
                  />
                )}
              </Link>
            );
          })}

          {count > 1 && (
            <>
              <button
                onClick={() => setIndex((i) => (i - 1 + count) % count)}
                className="absolute left-3 sm:left-5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-[#211B1B]/75 hover:bg-[#EFC0AB] text-[#FFF8F1] hover:text-[#211B1B] border border-[#EFC0AB]/40 flex items-center justify-center transition-colors z-10"
                aria-label="Previous banner"
              >
                <ChevronLeft size={16} strokeWidth={1.6} />
              </button>
              <button
                onClick={() => setIndex((i) => (i + 1) % count)}
                className="absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-[#211B1B]/75 hover:bg-[#EFC0AB] text-[#FFF8F1] hover:text-[#211B1B] border border-[#EFC0AB]/40 flex items-center justify-center transition-colors z-10"
                aria-label="Next banner"
              >
                <ChevronRight size={16} strokeWidth={1.6} />
              </button>

              <div className="absolute bottom-3 sm:bottom-5 left-1/2 -translate-x-1/2 flex gap-2 z-10">
                {banners.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setIndex(i)}
                    aria-label={`Slide ${i + 1}`}
                    className="h-[2.5px] rounded-full transition-all duration-300"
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
      </div>
    </section>
  );
}
