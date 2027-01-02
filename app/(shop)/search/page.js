'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Search, ArrowRight } from 'lucide-react';
import ProductCard from '@/components/ProductCard';
import { FloralDivider } from '@/components/MotionPrimitives';

function SearchResults() {
  const params = useSearchParams();
  const router = useRouter();
  const q = params.get('q') || '';
  const [input, setInput] = useState(q);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setInput(q);
    setLoading(true);
    fetch(`/api/search?q=${encodeURIComponent(q)}`)
      .then((r) => r.json())
      .then((d) => setProducts(d.products || []))
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, [q]);

  function onSubmit(e) {
    e.preventDefault();
    router.push(`/search?q=${encodeURIComponent(input.trim())}`);
  }

  return (
    <div className="bg-[#FFF8F1] min-h-[70vh]">
      <section className="bg-[#FBE9DF]/60 border-b border-[#D9BBA8] py-14">
        <div className="max-w-2xl mx-auto px-5 text-center">
          <p className="vh-eyebrow">Boutique Search</p>
          <h1 className="font-display text-3xl sm:text-5xl text-[#211B1B] mt-2">
            {q ? `Results for “${q}”` : 'Find Your Piece'}
          </h1>
          <form onSubmit={onSubmit} className="mt-7 relative">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A77B68]" />
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Search sarees, kurtis, festive wear..."
              className="vh-input pl-11 pr-12 py-3.5 text-center sm:text-left"
            />
            <button
              type="submit"
              aria-label="Search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#211B1B] hover:text-[#A77B68]"
            >
              <ArrowRight size={17} />
            </button>
          </form>
          {!loading && (
            <p className="text-xs text-[#79665D] mt-4">
              {products.length} {products.length === 1 ? 'piece' : 'pieces'} found
            </p>
          )}
        </div>
      </section>

      <div className="max-w-[1360px] mx-auto px-5 sm:px-8 py-12">
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="aspect-[3/4] rounded-[2px] bg-[#FBE9DF] animate-pulse" />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-20">
            <FloralDivider className="mb-5" />
            <p className="font-display text-3xl text-[#261E1C]">No pieces matched your search</p>
            <p className="text-sm text-[#79665D] mt-2">
              Try another keyword or explore our complete collection.
            </p>
            <Link href="/products" className="vh-btn-primary mt-6">
              Explore Collections
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5 sm:gap-7">
            {products.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="max-w-6xl mx-auto px-5 py-24 text-center text-sm text-[#79665D]">Loading search...</div>}>
      <SearchResults />
    </Suspense>
  );
}
