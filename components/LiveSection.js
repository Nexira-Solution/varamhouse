'use client';

import { useState } from 'react';
import { getYouTubeId } from '@/lib/youtube';
import { Radio } from 'lucide-react';
import { FloralDivider } from './MotionPrimitives';

const TABS = [
  { key: 'yesterday', label: 'Yesterday', hint: 'Watch the replay' },
  { key: 'today', label: 'Today', hint: 'Live showcase' },
  { key: 'tomorrow', label: 'Tomorrow', hint: 'Coming up next' },
];

export default function LiveSection({ streams }) {
  const slots = TABS.map((t) => ({
    ...t,
    title: streams?.[t.key]?.title || '',
    id: getYouTubeId(streams?.[t.key]?.url),
  }));

  const hasAny = slots.some((s) => s.id);
  const initial =
    slots.find((s) => s.key === 'today' && s.id)?.key ||
    slots.find((s) => s.id)?.key ||
    'today';
  const [active, setActive] = useState(initial);

  if (!hasAny) return null;

  const current = slots.find((s) => s.key === active);

  return (
    <section className="max-w-4xl mx-auto px-5 sm:px-8 py-16 sm:py-20">
      <div className="text-center mb-8">
        <p className="vh-eyebrow inline-flex items-center gap-2">
          <Radio size={12} className="text-[#A77B68]" /> Live Atelier
        </p>
        <h2 className="font-display text-3xl sm:text-4xl text-[#261E1C] mt-2">
          Watch Us Live
        </h2>
        <FloralDivider className="mt-4" />
      </div>

      <div className="flex justify-center gap-3 mb-6">
        {slots.map((s) => {
          const isActive = s.key === active;
          return (
            <button
              key={s.key}
              type="button"
              disabled={!s.id}
              onClick={() => setActive(s.key)}
              className={`px-5 py-2.5 text-[11px] font-medium tracking-[0.18em] uppercase rounded-[2px] border transition-all disabled:opacity-35 ${
                isActive
                  ? 'bg-[#211B1B] text-[#FFF8F1] border-[#211B1B]'
                  : 'bg-white text-[#261E1C] border-[#D9BBA8] hover:border-[#A77B68]'
              }`}
            >
              {s.label}
            </button>
          );
        })}
      </div>

      {current?.id ? (
        <div>
          <div className="relative w-full aspect-video overflow-hidden rounded-[2px] border border-[#D9BBA8] shadow-luxe bg-[#211B1B]">
            <iframe
              key={current.id}
              src={`https://www.youtube-nocookie.com/embed/${current.id}?rel=0`}
              title={current.title || `${current.label} live`}
              loading="lazy"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; picture-in-picture"
              allowFullScreen
              className="absolute inset-0 w-full h-full"
            />
          </div>
          <p className="mt-4 text-center text-xs tracking-wide text-[#79665D]">
            <span className="font-medium text-[#A77B68] uppercase tracking-[0.15em]">{current.hint}</span>
            {current.title && <span> · {current.title}</span>}
          </p>
        </div>
      ) : (
        <p className="text-center text-sm text-[#79665D]">Nothing scheduled for this slot.</p>
      )}
    </section>
  );
}
