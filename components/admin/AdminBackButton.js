'use client';

import { usePathname, useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';

function getFallback(pathname = '') {
  if (/^\/admin\/products\/.+/.test(pathname)) return '/admin/products';
  if (/^\/admin\/orders\/.+/.test(pathname)) return '/admin/orders';
  if (/^\/admin\/cofounder\/.+/.test(pathname)) return '/admin/cofounder';
  if (/^\/admin\/(banners|categories|coupons)$/.test(pathname)) return '/admin/settings';
  return '/admin';
}

export default function AdminBackButton() {
  const pathname = usePathname();
  const router = useRouter();

  // Hide on the admin dashboard home
  if (!pathname || pathname === '/admin' || pathname === '/admin/login') return null;

  const fallback = getFallback(pathname);

  function handleBack() {
    if (typeof window !== 'undefined' && window.history.length > 1) {
      router.back();
    } else {
      router.push(fallback);
    }
  }

  return (
    <button
      type="button"
      onClick={handleBack}
      aria-label="Go back"
      className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.14em] text-[#79665D] hover:text-[#211B1B] px-2.5 py-1.5 -ml-2.5 rounded-[4px] hover:bg-[#FBE9DF]/70 transition-colors"
    >
      <ArrowLeft size={15} strokeWidth={1.7} />
      <span>Back</span>
    </button>
  );
}
