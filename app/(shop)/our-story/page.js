import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { FloralDivider } from '@/components/MotionPrimitives';

export const metadata = {
  title: 'Our Story',
  description: 'The journey, heritage, and philosophy behind Varam House.',
};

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

export default function OurStoryPage() {
  return (
    <div className="bg-[#FFF8F1] min-h-screen">
      {/* Full-bleed Hero */}
      <section className="relative min-h-[440px] sm:min-h-[540px] flex items-center bg-[#211B1B] overflow-hidden">
        <Image
          src="/images/brand-story.jpg"
          alt="Varam House heritage courtyard"
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#211B1B]/85 via-[#211B1B]/50 to-transparent" />
        <div className="relative z-10 max-w-[1240px] mx-auto w-full px-5 sm:px-8 py-20">
          <p className="text-[10.5px] font-medium tracking-[0.26em] uppercase text-[#EFC0AB]">
            Our Story
          </p>
          <h1 className="font-display text-5xl sm:text-7xl text-[#FFF8F1] mt-3 leading-[1.04]">
            Tradition, <em className="italic text-[#F7D5C5]">Reimagined</em>
          </h1>
          <p className="font-display italic text-xl text-[#E8C8B4] mt-3 max-w-md">
            Where every thread carries a story of grace.
          </p>
        </div>
      </section>

      {/* Timeline Chapters */}
      <section className="max-w-[1000px] mx-auto px-5 sm:px-8 py-20 sm:py-28">
        <div className="text-center mb-16">
          <p className="vh-eyebrow">Our Journey</p>
          <h2 className="font-display text-4xl sm:text-5xl text-[#211B1B] mt-2">
            Crafted With Intention
          </h2>
          <FloralDivider className="mt-5" />
        </div>

        <div className="space-y-12 border-l border-[#D9BBA8] pl-8 sm:pl-12 ml-2">
          {CHAPTERS.map((ch) => (
            <div key={ch.step} className="relative">
              <span className="absolute -left-[37px] sm:-left-[53px] top-2 w-2.5 h-2.5 rounded-full bg-[#EFC0AB] border-2 border-[#211B1B]" />
              <p className="vh-eyebrow text-[10px]">{ch.step}</p>
              <h3 className="font-display text-3xl sm:text-4xl text-[#211B1B] mt-1">{ch.title}</h3>
              <p className="text-[15px] leading-[1.9] text-[#79665D] mt-3 max-w-2xl">{ch.text}</p>
            </div>
          ))}
        </div>

        <div className="mt-20 text-center bg-[#FBE9DF]/65 border border-[#D9BBA8] p-10 sm:p-14 rounded-[2px]">
          <p className="font-script text-5xl text-[#A77B68]">Varam House</p>
          <p className="font-display italic text-2xl text-[#211B1B] mt-2">
            Elegance is never loud — it is remembered.
          </p>
          <Link href="/products" className="vh-btn-primary mt-8">
            Shop The Collection <ArrowRight size={14} />
          </Link>
        </div>
      </section>
    </div>
  );
}
