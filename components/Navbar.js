'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Search,
  ShoppingBag,
  Menu,
  X,
  Heart,
  MessageCircle,
  Loader2,
  ArrowRight,
} from 'lucide-react';
import { useCart } from './CartContext';
import { useWishlist } from './WhishlistContext';
import CouponMarquee from './CouponMarquee';
import BrandLogo from './BrandLogo';
import CartDrawer from './CartDrawer';
import { formatINR } from '@/lib/utils';

const DEFAULT_WHATSAPP = '919790908654';

// Clean primary navigation with Track Order placed right next to Our Story
const NAV_LINKS = [
  { label: 'Home', href: '/' },
  { label: 'Collections', href: '/products' },
  { label: 'Our Story', href: '/about' },
  { label: 'Track Order', href: '/orders' },
  { label: 'Contact Us', href: '/contact' },
];

export default function Navbar({
  categories = [],
  whatsappNumber = DEFAULT_WHATSAPP,
  instagram,
}) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const searchContainerRef = useRef(null);
  const pathname = usePathname();
  const router = useRouter();
  const { count, openDrawer } = useCart();
  const { wishlist } = useWishlist();
  const wishlistCount = wishlist?.length || 0;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Auto-close search and mobile menu on route change
  useEffect(() => {
    setMenuOpen(false);
    setSearchOpen(false);
    setQuery('');
    setResults([]);
  }, [pathname]);

  // Auto-close search on outside click or Escape
  useEffect(() => {
    if (!searchOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setSearchOpen(false);
        setQuery('');
        setResults([]);
      }
    };
    const onClickOutside = (e) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target)) {
        setSearchOpen(false);
      }
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, [searchOpen]);

  // Live debounced product search (stays inline without navigating away)
  useEffect(() => {
    if (!searchOpen) return undefined;
    const q = query.trim();
    if (!q) {
      setResults([]);
      setSearching(false);
      return undefined;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`, {
          signal: controller.signal,
        });
        const data = await res.json();
        setResults((data.products || []).slice(0, 8));
      } catch (err) {
        if (err.name !== 'AbortError') setResults([]);
      } finally {
        if (!controller.signal.aborted) setSearching(false);
      }
    }, 200);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, searchOpen]);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [menuOpen]);

  const cleanWa = String(whatsappNumber || DEFAULT_WHATSAPP).replace(/\D/g, '');

  const closeSearch = () => {
    setSearchOpen(false);
    setQuery('');
    setResults([]);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = query.trim();
    if (!q) return;
    closeSearch();
    router.push(`/products?q=${encodeURIComponent(q)}`);
  };

  return (
    <>
      <CouponMarquee instagram={instagram} />

      <header
        ref={searchContainerRef}
        className={`sticky top-0 z-50 transition-all duration-300 font-body ${
          scrolled
            ? 'bg-[#211B1B]/95 backdrop-blur-md shadow-[0_8px_30px_-12px_rgba(33,27,27,0.5)]'
            : 'bg-[#211B1B]'
        }`}
        style={{ borderBottom: '1px solid rgba(239, 192, 171, 0.16)' }}
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8">
          <div className="flex items-center justify-between h-[82px] sm:h-[96px]">
            {/* Left: Varam House floral logo */}
            <div className="flex items-center shrink-0">
              <Link href="/" className="flex items-center" aria-label="Varam House Home">
                <BrandLogo heightClass="h-14 sm:h-[72px]" width={260} height={104} priority tone="dark" />
              </Link>
            </div>

            {/* Center: Navigation (Home, Collections, Our Story, Track Order, Contact Us) */}
            <nav className="hidden lg:flex items-center gap-7 xl:gap-9" aria-label="Primary Navigation">
              {NAV_LINKS.map((item) => {
                const isActive =
                  item.href === '/'
                    ? pathname === '/'
                    : pathname?.startsWith(item.href);

                return (
                  <Link
                    key={item.label}
                    href={item.href}
                    className={`vh-link-underline font-body text-[12.5px] font-medium tracking-[0.16em] uppercase transition-colors ${
                      isActive ? 'text-[#EFC0AB]' : 'text-[#FFF8F1] hover:text-[#EFC0AB]'
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            {/* Right: Search toggle, Wishlist, Shopping Bag */}
            <div className="flex items-center gap-1 sm:gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setSearchOpen((v) => !v)}
                aria-label="Toggle search"
                className="p-2 text-[#FFF8F1] hover:text-[#EFC0AB] transition-colors"
              >
                {searchOpen ? <X size={19} strokeWidth={1.5} /> : <Search size={19} strokeWidth={1.5} />}
              </button>

              <Link
                href="/wishlist"
                aria-label="Wishlist"
                className="relative p-2 text-[#FFF8F1] hover:text-[#EFC0AB] transition-colors"
              >
                <Heart size={19} strokeWidth={1.5} />
                {wishlistCount > 0 && (
                  <span className="absolute top-0.5 right-0.5 min-w-[17px] h-[17px] px-1 rounded-full bg-[#EFC0AB] text-[#211B1B] text-[10px] font-semibold flex items-center justify-center font-body">
                    {wishlistCount > 9 ? '9+' : wishlistCount}
                  </span>
                )}
              </Link>

              <button
                type="button"
                onClick={openDrawer}
                aria-label="Open Shopping Bag"
                className="relative p-2 text-[#FFF8F1] hover:text-[#EFC0AB] transition-colors"
              >
                <ShoppingBag size={19} strokeWidth={1.5} />
                {count > 0 && (
                  <motion.span
                    key={count}
                    initial={{ scale: 0.7 }}
                    animate={{ scale: 1 }}
                    className="absolute top-0.5 right-0.5 min-w-[17px] h-[17px] px-1 rounded-full bg-[#EFC0AB] text-[#211B1B] text-[10px] font-semibold flex items-center justify-center font-body"
                  >
                    {count > 9 ? '9+' : count}
                  </motion.span>
                )}
              </button>

              <button
                type="button"
                className="lg:hidden p-2 -mr-2 text-[#FFF8F1] hover:text-[#EFC0AB] transition-colors"
                onClick={() => setMenuOpen(true)}
                aria-label="Open navigation menu"
              >
                <Menu size={22} strokeWidth={1.5} />
              </button>
            </div>
          </div>
        </div>

        {/* Inline Live Filtering Search Bar (no separate page needed, zero icon overlap, auto-closes!) */}
        <AnimatePresence>
          {searchOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
              className="absolute left-0 right-0 top-full bg-[#FFF8F1] border-b border-[#D9BBA8] shadow-[0_24px_50px_-20px_rgba(33,27,27,0.3)] z-50"
            >
              <div className="max-w-3xl mx-auto px-4 sm:px-6 py-5">
                <form
                  onSubmit={handleSearchSubmit}
                  className="flex items-center gap-3 bg-white border border-[#D9BBA8] focus-within:border-[#A77B68] rounded-[4px] px-4 py-3 transition-colors"
                >
                  <Search size={18} strokeWidth={1.6} className="text-[#A77B68] shrink-0" />
                  <input
                    autoFocus
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search sarees, kurtis, dresses, accessories..."
                    className="w-full bg-transparent outline-none text-[15px] text-[#261E1C] placeholder:text-[#9C8A82] font-body"
                  />
                  {searching && <Loader2 size={16} className="animate-spin text-[#A77B68] shrink-0" />}
                  {query && (
                    <button
                      type="button"
                      onClick={() => {
                        setQuery('');
                        setResults([]);
                      }}
                      aria-label="Clear search"
                      className="text-[#79665D] hover:text-[#211B1B] shrink-0"
                    >
                      <X size={16} />
                    </button>
                  )}
                  <button
                    type="submit"
                    aria-label="View all matching products"
                    className="pl-2 text-[#211B1B] hover:text-[#A77B68] transition-colors shrink-0 border-l border-[#E8D6CB]"
                  >
                    <ArrowRight size={17} strokeWidth={1.7} />
                  </button>
                </form>

                {/* Live filtered results */}
                {query.trim().length > 0 && (
                  <div className="mt-4 max-h-[58vh] overflow-y-auto" data-lenis-prevent>
                    {!searching && results.length === 0 ? (
                      <p className="py-6 text-center text-sm text-[#79665D] font-body">
                        No pieces matched &ldquo;{query.trim()}&rdquo;.
                      </p>
                    ) : (
                      <>
                        <ul className="divide-y divide-[#E8D6CB]">
                          {results.map((p) => {
                            const img = p.variants?.[0]?.images?.[0] || '/placeholder.png';
                            const price = p.basePrice || p.variants?.[0]?.price || 0;
                            return (
                              <li key={p._id}>
                                <Link
                                  href={`/product/${p.slug}`}
                                  onClick={closeSearch}
                                  className="flex items-center gap-4 py-3 px-2 hover:bg-[#FBE9DF]/55 rounded-[4px] transition-colors group"
                                >
                                  <div className="relative w-12 h-16 shrink-0 overflow-hidden rounded-[2px] bg-[#FBE9DF] border border-[#E8D6CB]">
                                    <Image
                                      src={img}
                                      alt={p.name}
                                      fill
                                      sizes="48px"
                                      className="object-cover"
                                    />
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <p className="font-body text-[14.5px] font-medium text-[#261E1C] group-hover:text-[#A77B68] truncate transition-colors">
                                      {p.name}
                                    </p>
                                    <p className="font-body text-sm text-[#79665D] mt-0.5">
                                      {formatINR(price)}
                                    </p>
                                  </div>
                                  <ArrowRight size={15} className="text-[#A77B68] opacity-60 group-hover:opacity-100 group-hover:translate-x-1 transition-all shrink-0" />
                                </Link>
                              </li>
                            );
                          })}
                        </ul>
                        {results.length > 0 && (
                          <div className="pt-3 mt-2 border-t border-[#E8D6CB] text-center">
                            <Link
                              href={`/products?q=${encodeURIComponent(query.trim())}`}
                              onClick={closeSearch}
                              className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-[#A77B68] hover:text-[#211B1B] transition-colors"
                            >
                              View all results for &ldquo;{query.trim()}&rdquo; <ArrowRight size={13} />
                            </Link>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                )}

                {/* Quick category chips when empty */}
                {!query.trim() && categories.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2 mt-4">
                    <span className="text-xs uppercase tracking-[0.16em] text-[#79665D] mr-1">
                      Popular:
                    </span>
                    {categories.slice(0, 6).map((c) => (
                      <Link
                        key={c._id}
                        href={`/products?category=${encodeURIComponent(c.slug)}`}
                        onClick={closeSearch}
                        className="px-3 py-1.5 text-xs font-medium text-[#261E1C] bg-[#FBE9DF]/70 hover:bg-[#EFC0AB] border border-[#D9BBA8] rounded-[2px] transition-colors"
                      >
                        {c.name}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {menuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMenuOpen(false)}
              className="lg:hidden fixed inset-0 z-[80] bg-[#211B1B]/60 backdrop-blur-[2px]"
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 32, stiffness: 320 }}
              className="lg:hidden fixed right-0 top-0 bottom-0 z-[90] w-[86vw] max-w-[350px] bg-[#211B1B] text-[#FFF8F1] flex flex-col border-l border-[#EFC0AB]/15 font-body"
              data-lenis-prevent
            >
              <div className="flex items-center justify-between px-6 py-5 border-b border-[#EFC0AB]/15">
                <BrandLogo heightClass="h-12" width={200} height={80} tone="dark" />
                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  aria-label="Close menu"
                  className="p-1.5 text-[#FFF8F1]/80 hover:text-[#EFC0AB]"
                >
                  <X size={22} strokeWidth={1.5} />
                </button>
              </div>

              <nav className="flex-1 overflow-y-auto px-6 py-4 space-y-1">
                {NAV_LINKS.map((item) => (
                  <Link
                    key={item.label}
                    href={item.href}
                    onClick={() => setMenuOpen(false)}
                    className="block py-3.5 text-[13px] font-medium tracking-[0.18em] uppercase border-b border-[#EFC0AB]/12 text-[#FFF8F1]/92 hover:text-[#EFC0AB] transition-colors"
                  >
                    {item.label}
                  </Link>
                ))}

                <div className="pt-5 space-y-2">
                  <Link
                    href="/wishlist"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center justify-between py-2.5 text-xs tracking-[0.16em] uppercase text-[#FFF8F1]/80 hover:text-[#EFC0AB]"
                  >
                    <span className="flex items-center gap-3">
                      <Heart size={15} /> Wishlist
                    </span>
                    {wishlistCount > 0 && (
                      <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#EFC0AB] text-[#211B1B] font-semibold">
                        {wishlistCount}
                      </span>
                    )}
                  </Link>
                  {cleanWa && (
                    <a
                      href={`https://wa.me/${cleanWa}`}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-3 py-2.5 text-xs tracking-[0.16em] uppercase text-[#EFC0AB]"
                    >
                      <MessageCircle size={15} /> WhatsApp Stylist
                    </a>
                  )}
                </div>
              </nav>

              <div className="px-6 py-4 border-t border-[#EFC0AB]/15 text-[11px] tracking-[0.18em] uppercase text-[#EFC0AB]/65">
                Curated Fashion Boutique
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Slide-over Shopping Bag Drawer */}
      <CartDrawer />
    </>
  );
}
