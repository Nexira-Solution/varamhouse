'use client';

import { Star } from 'lucide-react';
import { FloralDivider } from './MotionPrimitives';

export default function ReviewSection({ reviews = [] }) {
  if (!reviews?.length) return null;

  return (
    <section className="py-16 sm:py-24 bg-[#FFF8F1] border-t border-[#E8D6CB]">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
        <div className="text-center mb-12">
          <p className="vh-eyebrow">Words of Appreciation</p>
          <h2 className="font-display text-3xl sm:text-5xl text-[#261E1C] mt-2">
            Loved by Women Like You
          </h2>
          <FloralDivider className="mt-5" />
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {reviews.slice(0, 6).map((r) => (
            <article
              key={r._id}
              className="bg-white border border-[#E8D6CB] p-7 rounded-[2px] flex flex-col justify-between shadow-card hover:shadow-soft transition-shadow"
            >
              <div>
                <div className="flex items-center gap-1 mb-4">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      size={13}
                      strokeWidth={1.5}
                      style={{
                        color: i < (r.rating || 5) ? '#A77B68' : '#D9BBA8',
                        fill: i < (r.rating || 5) ? '#EFC0AB' : 'none',
                      }}
                    />
                  ))}
                </div>
                <p className="font-display italic text-[19px] leading-relaxed text-[#261E1C]">
                  &ldquo;{r.comment}&rdquo;
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-[#E8D6CB] flex items-center justify-between text-xs">
                <span className="font-medium text-[#261E1C] tracking-wide">{r.customerName}</span>
                {r.product?.name && (
                  <span className="text-[#79665D] truncate max-w-[150px]">{r.product.name}</span>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
