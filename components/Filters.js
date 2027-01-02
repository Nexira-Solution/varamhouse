'use client';

import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { ChevronDown, SlidersHorizontal } from 'lucide-react';

export default function Filters({ sort, onSortChange }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const handleChange = (value) => {
    if (typeof onSortChange === 'function') {
      onSortChange(value);
    } else {
      const params = new URLSearchParams(searchParams.toString());
      params.set('sort', value);
      params.set('page', '1');
      router.push(`${pathname}?${params.toString()}`);
    }
  };

  return (
    <div className="flex items-center justify-between gap-4 py-3.5 border-y border-[#E8D6CB]">
      <div className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.2em] text-[#79665D]">
        <SlidersHorizontal size={13} strokeWidth={1.5} className="text-[#A77B68]" />
        <span>Refine Edit</span>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        <span className="hidden sm:inline text-[10.5px] uppercase tracking-[0.2em] text-[#79665D]">
          Sort By
        </span>
        <div className="relative">
          <select
            value={sort}
            onChange={(e) => handleChange(e.target.value)}
            aria-label="Sort products"
            className="appearance-none bg-transparent outline-none text-[12px] font-medium tracking-wide text-[#261E1C] pr-7 pl-2 py-1 border-b border-[#D9BBA8] focus:border-[#A77B68] cursor-pointer"
          >
            <option value="newest">Newest Arrivals</option>
            <option value="popular">Most Popular</option>
            <option value="priceLow">Price: Low to High</option>
            <option value="priceHigh">Price: High to Low</option>
            <option value="rating">Highest Rated</option>
          </select>
          <ChevronDown
            size={13}
            strokeWidth={1.5}
            className="absolute right-0.5 top-1/2 -translate-y-1/2 pointer-events-none text-[#A77B68]"
          />
        </div>
      </div>
    </div>
  );
}
