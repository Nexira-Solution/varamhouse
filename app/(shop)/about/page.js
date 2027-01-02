import Image from 'next/image';
import Link from 'next/link';
import { Award, Sparkles, Heart, Gift, ArrowRight } from 'lucide-react';
import { FloralDivider } from '@/components/MotionPrimitives';

export const metadata = {
  title: 'About Varam House & Our Story',
  description:
    'Discover the vision, heritage, and craftsmanship behind Varam House — Curated Fashion Boutique in Chennai.',
  alternates: { canonical: '/about' },
};

const HIGHLIGHTS = [
  { icon: Award, label: 'Premium Quality', desc: 'Hand-selected textiles & finishing' },
  { icon: Sparkles, label: 'Trendy Designs', desc: 'Modern silhouettes, rooted charm' },
  { icon: Heart, label: 'Elegant Styles', desc: 'Flattering drapes for every occasion' },
  { icon: Gift, label: 'Perfect for Gifting', desc: 'Curated wraps & thoughtful presentation' },
];

const CHAPTERS = [
  {
    step: 'Chapter I',
    title: 'The Inspiration',
    text: 'Inspired by heirlooms tucked in warm silk trunks and the quiet dignity of handcrafted Indian weaves, Varam House began with a singular desire: to make boutique-grade ethnic elegance accessible online.',
  },
  {
    step: 'Chapter II',
    title: 'The Curation',
    text: 'Instead of endless fast-fashion racks, we hand-select small batches — focusing on refined hues like blush peach, champagne gold, ivory, and deep espresso, elevated by subtle embroidery and fine drapes.',
  },
  {
    step: 'Chapter III',
    title: 'The Modern Woman',
    text: 'Today, Varam House dresses women across India for weddings, festivals, intimate dinners, and everyday elegance — celebrating tradition reimagined for modern living.',
  },
];

export default function AboutPage() {
  return (
    <div className="bg-[#FFF8F1] min-h-screen font-body">
      {/* Dark Chocolate Banner */}
      <section className="bg-[#211B1B] text-[#FFF8F1] py-16 sm:py-20 border-b border-[#EFC0AB]/20">
        <div className="max-w-3xl mx-auto px-5 text-center">
          <p className="text-xs font-medium tracking-[0.24em] uppercase text-[#EFC0AB]">
            Varam House Boutique
          </p>
          <h1 className="font-display text-4xl sm:text-6xl mt-3 leading-[1.08]">
            About <em className="italic text-[#F7D5C5]">Varam House</em>
          </h1>
          <p className="text-sm sm:text-base text-[#E8C8B4]/88 mt-4 leading-relaxed max-w-xl mx-auto">
            Where timeless Indian craftsmanship meets quiet contemporary elegance.
          </p>
          <FloralDivider tone="dark" className="mt-6" />
        </div>
      </section>

      {/* 1. FIRST: About Section (moved from Homepage) */}
      <section id="about" className="max-w-[1280px] mx-auto px-5 sm:px-8 py-16 sm:py-24 scroll-mt-24">
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          <div className="lg:col-span-6 relative">
            <div className="relative aspect-[3/4] max-w-[500px] mx-auto lg:mx-0 overflow-hidden rounded-[4px] border border-[#D9BBA8] shadow-luxe bg-[#FBE9DF]">
              <Image
                src="/images/about-boutique.jpg"
                alt="Inside Varam House curated boutique clothing rack"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 500px"
                className="object-cover"
              />
            </div>
            <div
              aria-hidden="true"
              className="hidden sm:block absolute -bottom-5 -right-2 lg:right-8 w-36 h-36 border border-[#EFC0AB] -z-0 pointer-events-none rounded-[4px]"
            />
          </div>

          <div className="lg:col-span-6">
            <p className="vh-eyebrow">About Varam House</p>
            <h2 className="font-display text-4xl sm:text-5xl lg:text-[56px] leading-[1.08] text-[#211B1B] mt-3">
              Fashion with a <em className="italic font-normal text-[#A77B68]">Purpose</em>
            </h2>
            <p className="mt-6 text-[15.5px] leading-[1.85] text-[#79665D] max-w-[52ch]">
              At Varam House, we bring together tradition and contemporary style, offering curated collections that make you feel elegant, confident, and effortlessly beautiful. Every silhouette is chosen for its drape, craftsmanship, and timeless warmth.
            </p>

            <div className="mt-9 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-6 pt-8 border-t border-[#E8D6CB]">
              {HIGHLIGHTS.map(({ icon: Icon, label, desc }) => (
                <div key={label} className="flex items-start gap-3">
                  <span className="w-10 h-10 rounded-full bg-[#FBE9DF] border border-[#D9BBA8] flex items-center justify-center text-[#A77B68] shrink-0">
                    <Icon size={16} strokeWidth={1.5} />
                  </span>
                  <div>
                    <p className="text-[13px] font-semibold tracking-[0.1em] uppercase text-[#261E1C]">
                      {label}
                    </p>
                    <p className="text-[13px] text-[#79665D] mt-0.5 leading-relaxed">{desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-10">
              <a href="#our-story" className="vh-btn-outline">
                Read Our Story <ArrowRight size={14} />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 2. SECOND: Our Story Section */}
      <section
        id="our-story"
        className="bg-[#FBE9DF]/45 border-t border-[#D9BBA8] py-16 sm:py-24 scroll-mt-24"
      >
        <div className="max-w-[1040px] mx-auto px-5 sm:px-8">
          <div className="text-center mb-14">
            <p className="vh-eyebrow">Our Story</p>
            <h2 className="font-display text-4xl sm:text-5xl text-[#211B1B] mt-2">
              Tradition, <em className="italic text-[#A77B68]">Reimagined</em>
            </h2>
            <p className="text-sm sm:text-base text-[#79665D] mt-3 max-w-xl mx-auto">
              Where every thread carries a story of grace.
            </p>
            <FloralDivider className="mt-5" />
          </div>

          <div className="space-y-12 border-l border-[#D9BBA8] pl-8 sm:pl-12 ml-2">
            {CHAPTERS.map((ch) => (
              <div key={ch.step} className="relative">
                <span className="absolute -left-[37px] sm:-left-[53px] top-2 w-2.5 h-2.5 rounded-full bg-[#EFC0AB] border-2 border-[#211B1B]" />
                <p className="vh-eyebrow text-xs">{ch.step}</p>
                <h3 className="font-display text-3xl sm:text-4xl text-[#211B1B] mt-1">{ch.title}</h3>
                <p className="text-[15.5px] leading-[1.9] text-[#79665D] mt-3 max-w-2xl">{ch.text}</p>
              </div>
            ))}
          </div>

          <div className="mt-16 text-center bg-[#FFF8F1] border border-[#D9BBA8] p-10 sm:p-14 rounded-[4px] shadow-card">
            <p className="font-script text-5xl text-[#A77B68]">Varam House</p>
            <p className="font-display italic text-2xl text-[#211B1B] mt-2">
              Elegance is never loud — it is remembered.
            </p>
            <Link href="/products" className="vh-btn-primary mt-8">
              Explore Collections <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
