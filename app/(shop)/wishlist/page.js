'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Heart, ArrowRight } from 'lucide-react';
import { useWishlist } from '@/components/WhishlistContext';
import ProductCard from '@/components/ProductCard';
import { FloralDivider } from '@/components/MotionPrimitives';

export default function WishlistPage() {
  const { wishlist } = useWishlist();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function fetchProducts() {
      if (!wishlist?.length) {
        if (active) {
          setProducts([]);
          setLoading(false);
        }
        return;
      }
      setLoading(true);
      try {
        const res = await fetch('/api/products/by-ids', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ids: wishlist }),
        });
        const data = await res.json();
        if (active) setProducts(data.products || []);
      } catch {
        if (active) setProducts([]);
      } finally {
        if (active) setLoading(false);
      }
    }
    fetchProducts();
    return () => {
      active = false;
    };
  }, [wishlist]);

  return (
    <div className="bg-[#FFF8F1] min-h-[75vh] py-14 sm:py-20">
      <div className="max-w-[1320px] mx-auto px-5 sm:px-8">
        <div className="text-center mb-12">
          <p className="vh-eyebrow">Saved Pieces</p>
          <h1 className="font-display text-4xl sm:text-5xl text-[#211B1B] mt-2">
            Your Wishlist
          </h1>
          <p className="text-sm text-[#79665D] mt-2">
            {products.length > 0
              ? `${products.length} treasured ${products.length === 1 ? 'piece' : 'pieces'} saved`
              : 'Pieces you adore will wait for you here'}
          </p>
          <FloralDivider className="mt-4" />
        </div>

        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="aspect-[3/4] bg-[#FBE9DF] animate-pulse rounded-[2px]" />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-20">
            <div className="w-16 h-16 rounded-full bg-[#FBE9DF] border border-[#D9BBA8] flex items-center justify-center mx-auto mb-5">
              <Heart size={24} strokeWidth={1.3} className="text-[#A77B68]" />
            </div>
            <p className="font-display text-3xl text-[#261E1C]">Nothing saved yet</p>
            <Link href="/products" className="vh-btn-primary mt-6">
              Explore Collections <ArrowRight size={14} />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5 sm:gap-7">
            {products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
