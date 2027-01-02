'use client';

import { useEffect, useState } from 'react';
import { Tag, Truck, Sparkles } from 'lucide-react';

export default function CouponMarquee({ instagram }) {
  const [coupons, setCoupons] = useState([]);
  const [freeShippingAbove, setFreeShippingAbove] = useState(null);

  useEffect(() => {
    fetch('/api/coupons?active=true')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setCoupons(d?.coupons || []))
      .catch(() => {});

    fetch('/api/admin/settings')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setFreeShippingAbove(d?.settings?.freeShippingAbove ?? null))
      .catch(() => {});
  }, []);

  const promoItems = [
    { type: 'welcome', text: 'Welcome to Varam House — Where Tradition Meets Elegance' },
    ...(freeShippingAbove != null && freeShippingAbove > 0
      ? [{ type: 'freeshipping', minOrderValue: freeShippingAbove }]
      : []),
    ...coupons,
  ];

  const loopItems = [...promoItems, ...promoItems, ...promoItems];

  return (
    <div
      className="relative overflow-hidden py-2 text-[#211B1B]"
      style={{
        background: 'linear-gradient(90deg, #EFC0AB 0%, #F7D5C5 50%, #EFC0AB 100%)',
        borderBottom: '1px solid rgba(33, 27, 27, 0.08)',
      }}
    >
      <div className="max-w-[1440px] mx-auto px-4 flex items-center justify-between gap-4">
        <div className="relative flex-1 overflow-hidden">
          <div className="flex animate-marquee whitespace-nowrap w-max">
            {loopItems.map((item, i) => (
              <span
                key={i}
                className="inline-flex items-center gap-2 mx-8 text-[11px] font-medium tracking-[0.14em] uppercase"
              >
                {item.type === 'welcome' ? (
                  <>
                    <Sparkles size={11} strokeWidth={1.6} className="text-[#A77B68] shrink-0" />
                    <span>{item.text}</span>
                  </>
                ) : item.type === 'freeshipping' ? (
                  <>
                    <Truck size={11} strokeWidth={1.6} className="text-[#A77B68] shrink-0" />
                    <span>Complimentary Shipping on Orders Above ₹{item.minOrderValue}</span>
                  </>
                ) : (
                  <>
                    <Tag size={11} strokeWidth={1.6} className="text-[#A77B68] shrink-0" />
                    <span>
                      Use Code <strong className="underline underline-offset-2">{item.code}</strong> for{' '}
                      {item.type === 'percent' ? `${item.value}% Off` : `₹${item.value} Off`}
                      {item.minOrderValue > 0 ? ` on orders above ₹${item.minOrderValue}` : ''}
                    </span>
                  </>
                )}
              </span>
            ))}
          </div>
        </div>

        {instagram && (
          <a
            href={instagram}
            target="_blank"
            rel="noreferrer"
            aria-label="Follow Varam House on Instagram"
            className="hidden sm:inline-flex items-center gap-1.5 text-[10px] font-medium tracking-[0.18em] uppercase text-[#211B1B]/80 hover:text-[#211B1B] transition-colors shrink-0 pl-4 border-l border-[#211B1B]/15"
          >
            Instagram
          </a>
        )}
      </div>
    </div>
  );
}
