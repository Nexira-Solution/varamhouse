'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Play, Instagram } from 'lucide-react';
import { FloralDivider } from './MotionPrimitives';

export default function ReelsSection({ reels = [], instagram }) {
  if (!reels?.length) return null;

  return (
    <section className="py-16 sm:py-24 bg-[#FBE9DF]/45 border-t border-[#E8D6CB]">
      <div className="max-w-[1320px] mx-auto px-5 sm:px-8">
        <div className="text-center mb-12">
          <p className="vh-eyebrow">Watch &amp; Shop</p>
          <h2 className="font-display text-3xl sm:text-5xl text-[#261E1C] mt-2">
            Styled In Motion
          </h2>
          <FloralDivider className="mt-5" />
          {instagram && (
            <a
              href={instagram}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 mt-5 text-[11px] font-medium tracking-[0.2em] uppercase text-[#261E1C] hover:text-[#A77B68] transition-colors border-b border-[#D9BBA8] pb-1"
            >
              <Instagram size={13} strokeWidth={1.6} />
              Follow Varam House on Instagram
            </a>
          )}
        </div>

        <div className="flex gap-5 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-3">
          {reels.map((reel) => (
            <div
              key={reel._id}
              className="min-w-[190px] sm:min-w-[230px] shrink-0 snap-start group"
            >
              <div className="relative aspect-[9/16] overflow-hidden bg-[#211B1B] border border-[#D9BBA8] rounded-[2px]">
                <Image
                  src={reel.thumbnail || '/placeholder.png'}
                  alt={reel.title || 'Varam House Reel'}
                  fill
                  sizes="(max-width: 640px) 190px, 230px"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-[#211B1B]/15 group-hover:bg-[#211B1B]/30 transition-colors" />
                <a
                  href={reel.instagramLink || '#'}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`Watch ${reel.title || 'reel'}`}
                  className="absolute inset-0 flex items-center justify-center"
                >
                  <span className="w-12 h-12 rounded-full bg-[#FFF8F1]/92 text-[#211B1B] flex items-center justify-center shadow-soft transition-transform duration-300 group-hover:scale-110">
                    <Play size={16} fill="currentColor" strokeWidth={0} className="ml-0.5" />
                  </span>
                </a>
              </div>

              <div className="pt-3 text-center">
                {reel.product?.name && (
                  <p className="font-display text-lg text-[#261E1C] line-clamp-1">
                    {reel.product.name}
                  </p>
                )}
                {reel.product?.slug && (
                  <Link
                    href={`/product/${reel.product.slug}`}
                    className="inline-block mt-1 text-[10.5px] font-medium tracking-[0.2em] uppercase text-[#A77B68] hover:text-[#211B1B] border-b border-[#EFC0AB] pb-0.5 transition-colors"
                  >
                    Shop The Look
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
