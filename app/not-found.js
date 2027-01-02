import Link from 'next/link';
import BrandLogo from '@/components/BrandLogo';
import { FloralDivider } from '@/components/MotionPrimitives';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#211B1B] text-[#FFF8F1] flex flex-col items-center justify-center px-6 text-center">
      <BrandLogo heightClass="h-16" width={220} height={88} tone="dark" />
      <p className="text-[10.5px] uppercase tracking-[0.28em] text-[#EFC0AB] mt-8">Error 404</p>
      <h1 className="font-display text-5xl sm:text-6xl mt-2">Page Not Found</h1>
      <FloralDivider tone="dark" className="my-5" />
      <p className="text-sm text-[#E8C8B4]/75 max-w-md leading-relaxed">
        The piece or page you were looking for may have moved. Let us guide you back to our curated collections.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-4">
        <Link href="/" className="vh-btn-peach">
          Return Home
        </Link>
        <Link
          href="/products"
          className="px-7 py-3.5 text-[11px] uppercase tracking-[0.18em] border border-[#EFC0AB]/40 text-[#FFF8F1] hover:border-[#EFC0AB] transition-colors rounded-[2px]"
        >
          Shop Collection
        </Link>
      </div>
    </div>
  );
}
