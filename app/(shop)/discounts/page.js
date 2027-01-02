import Link from 'next/link';
import { Tag } from 'lucide-react';
import { dbConnect } from '@/lib/mongodb';
import Product from '@/models/Product';
import ProductCard from '@/components/ProductCard';
import { FloralDivider } from '@/components/MotionPrimitives';
import { toCardProduct } from '@/lib/cardProduct';
import { liveDiscountQuery } from '@/lib/discount';

export const revalidate = 30;

export const metadata = {
  title: 'Seasonal Offers',
  description: 'Curated Varam House pieces currently available at special boutique prices.',
};

export default async function DiscountsPage() {
  let products = [];
  try {
    await dbConnect();
    products = JSON.parse(
      JSON.stringify(
        await Product.find({ isActive: true, ...liveDiscountQuery() })
          .sort({ createdAt: -1 })
          .lean()
      )
    );
  } catch {}

  return (
    <div className="bg-[#FFF8F1] min-h-[70vh]">
      <section className="bg-[#211B1B] text-[#FFF8F1] py-16 border-b border-[#EFC0AB]/20">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8 text-center">
          <p className="inline-flex items-center gap-2 text-[10.5px] font-medium tracking-[0.24em] uppercase text-[#EFC0AB]">
            <Tag size={12} /> Limited Privilege
          </p>
          <h1 className="font-display text-4xl sm:text-6xl mt-3">Seasonal Offers</h1>
          <p className="text-sm text-[#E8C8B4]/80 mt-2">
            Special pricing applies automatically to pieces added from this edit.
          </p>
          <FloralDivider tone="dark" className="mt-5" />
        </div>
      </section>

      <div className="max-w-[1360px] mx-auto px-5 sm:px-8 py-14">
        {products.length === 0 ? (
          <div className="text-center py-20 border border-[#E8D6CB] bg-white rounded-[2px]">
            <p className="font-display text-3xl text-[#261E1C]">No active offers at the moment</p>
            <p className="text-sm text-[#79665D] mt-2">Explore our latest curated arrivals instead.</p>
            <Link href="/products" className="vh-btn-primary mt-6">
              Explore Collections
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5 sm:gap-7">
            {products.map((p) => (
              <ProductCard key={p._id} product={toCardProduct(p, { discount: true })} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
