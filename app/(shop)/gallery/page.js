'use client';

import { useState } from 'react';
import Image from 'next/image';
import { X, ZoomIn } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { FloralDivider } from '@/components/MotionPrimitives';

const GALLERY_ITEMS = [
  { id: 1, src: '/images/hero-varam.jpg', title: 'Champagne Silk Edit', category: 'Editorial', span: 'sm:col-span-2 aspect-video' },
  { id: 2, src: '/images/journal-1.jpg', title: 'Hand-Embroidered Zari Work', category: 'Craftsmanship', span: 'aspect-[3/4]' },
  { id: 3, src: '/images/about-boutique.jpg', title: 'Inside the Atelier', category: 'Boutique', span: 'aspect-[3/4]' },
  { id: 4, src: '/images/journal-2.jpg', title: 'Ivory Festive Kurti', category: 'Lookbook', span: 'aspect-[3/4]' },
  { id: 5, src: '/images/journal-3.jpg', title: 'Heirloom Rose-Gold Accents', category: 'Styling', span: 'aspect-[3/4]' },
  { id: 6, src: '/images/brand-story.jpg', title: 'Golden Hour Courtyard', category: 'Editorial', span: 'sm:col-span-2 aspect-video' },
  { id: 7, src: '/images/journal-4.jpg', title: 'Tissue Silk Drape', category: 'Lookbook', span: 'aspect-[3/4]' },
];

const CATEGORIES = ['All', 'Editorial', 'Lookbook', 'Craftsmanship', 'Boutique', 'Styling'];

export default function GalleryPage() {
  const [filter, setFilter] = useState('All');
  const [active, setActive] = useState(null);

  const visible = filter === 'All' ? GALLERY_ITEMS : GALLERY_ITEMS.filter((i) => i.category === filter);

  return (
    <div className="bg-[#FFF8F1] min-h-screen">
      <section className="bg-[#211B1B] text-[#FFF8F1] py-16 sm:py-20 border-b border-[#EFC0AB]/20">
        <div className="max-w-3xl mx-auto px-5 text-center">
          <p className="text-[10.5px] font-medium tracking-[0.26em] uppercase text-[#EFC0AB]">
            Visual Journal
          </p>
          <h1 className="font-display text-4xl sm:text-6xl mt-3">The Art of Varam</h1>
          <p className="font-display italic text-xl text-[#E8C8B4]/85 mt-2">
            Stories woven in every detail
          </p>
          <FloralDivider tone="dark" className="mt-5" />
        </div>
      </section>

      <div className="max-w-[1360px] mx-auto px-5 sm:px-8 py-12 sm:py-16">
        {/* Category Filters */}
        <div className="flex flex-wrap items-center justify-center gap-2.5 mb-12">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilter(cat)}
              className={`px-5 py-2 text-[10.5px] font-medium uppercase tracking-[0.2em] rounded-[2px] border transition-colors ${
                filter === cat
                  ? 'bg-[#211B1B] text-[#FFF8F1] border-[#211B1B]'
                  : 'bg-white text-[#79665D] border-[#D9BBA8] hover:border-[#A77B68] hover:text-[#211B1B]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Asymmetric Editorial Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {visible.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActive(item)}
              className={`group relative overflow-hidden rounded-[2px] border border-[#D9BBA8] bg-[#FBE9DF] text-left ${item.span}`}
            >
              <Image
                src={item.src}
                alt={item.title}
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#211B1B]/75 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-6">
                <div className="flex items-end justify-between gap-4">
                  <div>
                    <p className="text-[9.5px] uppercase tracking-[0.24em] text-[#EFC0AB]">{item.category}</p>
                    <p className="font-display text-2xl text-[#FFF8F1] mt-0.5">{item.title}</p>
                  </div>
                  <ZoomIn size={18} className="text-[#EFC0AB] shrink-0" />
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {active && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActive(null)}
            className="fixed inset-0 z-[95] bg-[#211B1B]/95 flex items-center justify-center p-4 sm:p-10"
          >
            <button
              type="button"
              onClick={() => setActive(null)}
              aria-label="Close lightbox"
              className="absolute top-6 right-6 p-2 text-[#FFF8F1]/80 hover:text-[#EFC0AB]"
            >
              <X size={26} />
            </button>
            <div className="relative max-w-5xl w-full max-h-[82vh] flex flex-col items-center" onClick={(e) => e.stopPropagation()}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={active.src}
                alt={active.title}
                className="max-h-[74vh] w-auto object-contain rounded-[2px] border border-[#EFC0AB]/25"
              />
              <div className="mt-4 text-center">
                <p className="text-[10px] uppercase tracking-[0.24em] text-[#EFC0AB]">{active.category}</p>
                <p className="font-display text-2xl text-[#FFF8F1] mt-0.5">{active.title}</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
