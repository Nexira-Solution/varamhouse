'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Package,
  ListTree,
  ShoppingCart,
  Boxes,
  Image as ImageIcon,
  Sparkles,
  BellRing,
  Clapperboard,
  Star,
  Ticket,
  Layers,
  FileBarChart,
  Settings as SettingsIcon,
  Menu,
  X,
  LogOut,
  Percent,
  Receipt,
  ExternalLink,
} from 'lucide-react';
import BrandLogo from '@/components/BrandLogo';
import AdminBackButton from '@/components/admin/AdminBackButton';

const NAV = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/products', label: 'Products', icon: Package },
  { href: '/admin/discounts', label: 'Discounts', icon: Percent },
  { href: '/admin/categories', label: 'Categories', icon: ListTree },
  { href: '/admin/orders', label: 'Orders', icon: ShoppingCart },
  { href: '/admin/invoices', label: 'Invoices', icon: Receipt },
  { href: '/admin/inventory', label: 'Inventory', icon: Boxes },
  { href: '/admin/notify', label: 'Notify Requests', icon: BellRing },
  { href: '/admin/combos', label: 'Combo Offers', icon: Layers },
  { href: '/admin/banners', label: 'Banners', icon: ImageIcon },
  { href: '/admin/reels', label: 'Shop by Reels', icon: Clapperboard },
  { href: '/admin/reviews', label: 'Reviews', icon: Star },
  { href: '/admin/coupons', label: 'Coupons', icon: Ticket },
  { href: '/admin/reports', label: 'Sales Reports', icon: FileBarChart },
  { href: '/admin/cofounder', label: 'AI Cofounder', icon: Sparkles },
  { href: '/admin/settings', label: 'Settings', icon: SettingsIcon },
];

export default function AdminShell({ admin, children }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  async function logout() {
    await fetch('/api/admin/logout', { method: 'POST' });
    router.push('/admin/login');
  }

  return (
    <div className="min-h-screen flex bg-[#FFF8F1] text-[#261E1C]">
      {/* Mobile overlay */}
      {open && (
        <div
          className="fixed inset-0 z-40 lg:hidden bg-[#211B1B]/60 backdrop-blur-[2px]"
          onClick={() => setOpen(false)}
        />
      )}

      {/* Dark Chocolate Sidebar */}
      <aside
        className={`fixed lg:sticky lg:top-0 lg:h-screen z-50 inset-y-0 right-0 lg:right-auto lg:left-0 w-[262px] bg-[#211B1B] text-[#FFF8F1] flex flex-col transform transition-transform duration-300 lg:translate-x-0 border-l lg:border-l-0 lg:border-r border-[#EFC0AB]/15 ${
          open ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="relative flex flex-col items-center justify-center px-6 py-6 border-b border-[#EFC0AB]/15 shrink-0">
          <Link href="/admin" className="inline-flex items-center justify-center" onClick={() => setOpen(false)}>
            <BrandLogo heightClass="h-12" width={180} height={72} priority tone="dark" />
          </Link>
          <span className="text-[9.5px] tracking-[0.26em] uppercase mt-2 text-[#EFC0AB]/75">
            Boutique Management
          </span>
          <button
            className="lg:hidden absolute right-4 top-4 p-1 text-[#FFF8F1]/70 hover:text-[#EFC0AB]"
            onClick={() => setOpen(false)}
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 min-h-0 px-3 py-4 space-y-0.5 overflow-y-auto">
          {NAV.map(({ href, label, icon: Icon }) => {
            const active = pathname === href || (href !== '/admin' && pathname.startsWith(href));
            return (
              <Link
                key={href}
                href={href}
                onClick={() => setOpen(false)}
                className={`flex items-center gap-3 px-3.5 py-2.5 text-[13px] font-medium rounded-[2px] transition-all ${
                  active
                    ? 'bg-[#EFC0AB] text-[#211B1B] shadow-sm'
                    : 'text-[#FFF8F1]/70 hover:bg-[#2D2524] hover:text-[#FFF8F1]'
                }`}
              >
                <Icon size={16} strokeWidth={active ? 2 : 1.5} className={active ? 'text-[#211B1B]' : 'text-[#EFC0AB]/70'} />
                <span>{label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-[#EFC0AB]/15 space-y-1 shrink-0">
          <Link
            href="/"
            target="_blank"
            className="flex items-center gap-3 px-3.5 py-2 text-xs text-[#EFC0AB]/80 hover:text-[#EFC0AB] hover:bg-[#2D2524] rounded-[2px] transition-colors"
          >
            <ExternalLink size={14} /> View Storefront
          </Link>
          <button
            onClick={logout}
            className="flex items-center gap-3 px-3.5 py-2.5 text-[13px] font-medium w-full text-[#FFF8F1]/70 hover:bg-[#2D2524] hover:text-[#EFC0AB] rounded-[2px] transition-colors"
          >
            <LogOut size={16} strokeWidth={1.5} /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Clean Premium Topbar */}
        <header className="sticky top-0 z-30 h-16 px-4 sm:px-8 bg-[#FFF8F1]/95 backdrop-blur-md border-b border-[#E8D6CB] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="lg:hidden">
              <BrandLogo heightClass="h-10" width={150} height={60} />
            </div>
            <p className="hidden lg:block text-xs uppercase tracking-[0.2em] text-[#79665D]">
              Varam House Atelier Console
            </p>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <div className="text-right hidden sm:block">
              <p className="text-xs font-medium text-[#211B1B]">{admin?.name || admin?.email || 'Administrator'}</p>
              <p className="text-[10px] uppercase tracking-[0.16em] text-[#A77B68]">Boutique Admin</p>
            </div>
            <div className="w-9 h-9 rounded-full bg-[#211B1B] text-[#EFC0AB] font-display text-lg flex items-center justify-center border border-[#D9BBA8]">
              {(admin?.name || admin?.email || 'V')[0].toUpperCase()}
            </div>
            <button
              onClick={() => setOpen(true)}
              className="lg:hidden p-1.5 -mr-1.5 text-[#211B1B]"
              aria-label="Open menu"
            >
              <Menu size={22} />
            </button>
          </div>
        </header>

        <main className="flex-1 p-5 sm:p-8 max-w-[1320px] w-full mx-auto">
          <div className="mb-3">
            <AdminBackButton />
          </div>
          {children}
        </main>
      </div>
    </div>
  );
}
