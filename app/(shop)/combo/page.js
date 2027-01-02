export const dynamic = 'force-dynamic';

import Link from 'next/link';
import { Tag } from 'lucide-react';
import { dbConnect } from '@/lib/mongodb';
import Combo from '@/models/Combo';
import { formatINR } from '@/lib/utils';
import { FloralDivider } from '@/components/MotionPrimitives';

export const metadata = {
  title: 'Curated Combo Sets',
  description: 'Thoughtfully paired Varam House boutique combo edits.',
};

async function getCombos() {
  try {
    await dbConnect();
    const combos = await Combo.find({ isActive: true }).sort({ createdAt: -1 }).lean();
    return JSON.parse(JSON.stringify(combos));
  } catch {
    return [];
  }
}

export default async function CombosPage() {
  const combos = await getCombos();

  return (
    <div className="bg-[#FFF8F1] min-h-[70vh]">
      <section className="bg-[#FBE9DF]/65 border-b border-[#D9BBA8] py-16">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8 text-center">
          <p className="vh-eyebrow">Curated Sets</p>
          <h1 className="font-display text-4xl sm:text-6xl text-[#211B1B] mt-2">
            Boutique Combo Edits
          </h1>
          <p className="text-sm text-[#79665D] mt-2">Pair favourites together and enjoy curated savings</p>
          <FloralDivider className="mt-5" />
        </div>
      </section>

      <div className="max-w-[1320px] mx-auto px-5 sm:px-8 py-14">
        {combos.length === 0 ? (
          <div className="text-center py-20 bg-white border border-[#E8D6CB] rounded-[2px]">
            <Tag size={28} strokeWidth={1.3} className="mx-auto text-[#A77B68] mb-3" />
            <p className="font-display text-2xl text-[#261E1C]">No combo edits right now</p>
            <Link href="/products" className="vh-btn-outline mt-6">
              Browse All Pieces
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5 sm:gap-7">
            {combos.map((c) => {
              const isColorPack = c.type === 'color-pack';
              const cheapestPack =
                isColorPack && c.packOptions?.length
                  ? c.packOptions.reduce((min, p) => (p.price < min.price ? p : min), c.packOptions[0])
                  : null;
              const displayPrice = isColorPack ? cheapestPack?.price ?? 0 : c.comboPrice;
              const displayOriginal = isColorPack ? cheapestPack?.originalPrice ?? 0 : c.originalPrice;
              const savings = displayOriginal > displayPrice ? displayOriginal - displayPrice : 0;
              const pct = displayOriginal > 0 ? Math.round((savings / displayOriginal) * 100) : 0;

              return (
                <Link key={c._id} href={`/combo/${c.slug}`} className="group block">
                  <div className="relative aspect-[3/4] overflow-hidden bg-[#FBE9DF] border border-[#E8D6CB] rounded-[2px]">
                    {c.images?.[0] && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={c.images[0]}
                        alt={c.name}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    )}
                    {pct > 0 && (
                      <span className="absolute top-3 left-3 px-2.5 py-1 bg-[#EFC0AB] text-[#211B1B] text-[9.5px] font-semibold uppercase tracking-[0.16em] rounded-[2px]">
                        Save {pct}%
                      </span>
                    )}
                    {isColorPack && (
                      <span className="absolute top-3 right-3 px-2.5 py-1 bg-[#211B1B] text-[#FFF8F1] text-[9.5px] font-medium uppercase tracking-[0.16em] rounded-[2px]">
                        Color Pack
                      </span>
                    )}
                  </div>
                  <div className="pt-3.5">
                    <p className="font-display text-lg text-[#261E1C] line-clamp-1 group-hover:text-[#A77B68] transition-colors">
                      {c.name}
                    </p>
                    <div className="flex items-baseline gap-2.5 mt-1">
                      <span className="text-sm font-medium text-[#211B1B]">
                        {isColorPack && 'From '}
                        {formatINR(displayPrice)}
                      </span>
                      {savings > 0 && (
                        <span className="text-xs line-through text-[#79665D]/70">
                          {formatINR(displayOriginal)}
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
