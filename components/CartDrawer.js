'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { AnimatePresence, motion } from 'framer-motion';
import { X, ShoppingBag, Trash2, Plus, Minus, ArrowRight } from 'lucide-react';
import { useCart, cartKey, formatSelections } from '@/components/CartContext';
import { formatINRPrecise } from '@/lib/utils';

export default function CartDrawer() {
  const { items, isDrawerOpen, closeDrawer, updateQty, removeItem, subtotal, count } = useCart();

  useEffect(() => {
    if (!isDrawerOpen) return undefined;
    const onKey = (e) => e.key === 'Escape' && closeDrawer();
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [isDrawerOpen, closeDrawer]);

  return (
    <AnimatePresence>
      {isDrawerOpen && (
        <>
          <motion.div
            key="bag-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={closeDrawer}
            className="fixed inset-0 z-[80] bg-[#211B1B]/55 backdrop-blur-[2px]"
          />

          <motion.aside
            key="bag-panel"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 32, stiffness: 320 }}
            className="fixed right-0 top-0 bottom-0 z-[90] w-full max-w-[420px] bg-[#FFF8F1] text-[#261E1C] flex flex-col shadow-2xl border-l border-[#D9BBA8]"
            aria-label="Shopping Bag"
            data-lenis-prevent
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-5 bg-[#211B1B] text-[#FFF8F1] border-b border-[#EFC0AB]/20">
              <div className="flex items-center gap-3">
                <ShoppingBag size={18} strokeWidth={1.5} className="text-[#EFC0AB]" />
                <div>
                  <p className="font-display text-xl tracking-wide leading-none">Your Shopping Bag</p>
                  <p className="text-[10px] tracking-[0.2em] uppercase text-[#EFC0AB]/80 mt-1">
                    {count} {count === 1 ? 'Piece' : 'Pieces'} Selected
                  </p>
                </div>
              </div>
              <button
                onClick={closeDrawer}
                aria-label="Close shopping bag"
                className="p-2 text-[#FFF8F1]/80 hover:text-[#EFC0AB] transition-colors"
              >
                <X size={20} strokeWidth={1.5} />
              </button>
            </div>

            {/* Items */}
            <div className="flex-1 overflow-y-auto px-6 py-4">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <div className="w-16 h-16 rounded-full bg-[#FBE9DF] border border-[#D9BBA8] flex items-center justify-center mb-5">
                    <ShoppingBag size={24} strokeWidth={1.3} className="text-[#A77B68]" />
                  </div>
                  <p className="font-display text-2xl text-[#261E1C]">Your bag is empty</p>
                  <p className="text-xs text-[#79665D] mt-2 max-w-[240px] leading-relaxed">
                    Discover curated sarees, kurtis, and festive silhouettes crafted for timeless elegance.
                  </p>
                  <Link
                    href="/products"
                    onClick={closeDrawer}
                    className="vh-btn-primary mt-6"
                  >
                    Explore Collections
                  </Link>
                </div>
              ) : (
                <ul className="divide-y divide-[#E8D6CB]">
                  <AnimatePresence initial={false}>
                    {items.map((item) => {
                      const key = cartKey(item);
                      const selText = formatSelections(item);
                      const details = [
                        item.color,
                        item.size && item.size !== 'One Size' ? item.size : null,
                        item.sleeveType,
                        item.zipType,
                        selText,
                      ]
                        .filter(Boolean)
                        .join(' · ');

                      return (
                        <motion.li
                          key={key}
                          layout
                          initial={{ opacity: 0, y: 12 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, x: 30 }}
                          transition={{ duration: 0.25 }}
                          className="flex gap-4 py-4"
                        >
                          <div className="relative w-20 h-[104px] shrink-0 overflow-hidden bg-[#FBE9DF] border border-[#E8D6CB] rounded-[2px]">
                            <Image
                              src={item.image || '/placeholder.png'}
                              alt={item.name}
                              fill
                              sizes="80px"
                              className="object-cover"
                            />
                          </div>
                          <div className="flex-1 min-w-0 flex flex-col justify-between">
                            <div>
                              <div className="flex items-start justify-between gap-2">
                                <p className="font-display text-[17px] leading-snug text-[#261E1C] line-clamp-2">
                                  {item.name}
                                </p>
                                <button
                                  onClick={() => removeItem(key)}
                                  aria-label={`Remove ${item.name}`}
                                  className="text-[#79665D] hover:text-[#211B1B] transition-colors p-0.5 shrink-0"
                                >
                                  <Trash2 size={14} strokeWidth={1.5} />
                                </button>
                              </div>
                              {details && (
                                <p className="text-[11px] text-[#79665D] mt-1 line-clamp-2">{details}</p>
                              )}
                            </div>

                            <div className="flex items-center justify-between mt-3">
                              <div className="inline-flex items-center border border-[#D9BBA8] bg-white rounded-[2px]">
                                <button
                                  onClick={() => updateQty(key, item.qty - 1)}
                                  className="px-2 py-1 text-[#261E1C] hover:bg-[#FBE9DF] transition-colors"
                                  aria-label="Decrease quantity"
                                >
                                  <Minus size={12} />
                                </button>
                                <span className="px-2.5 text-xs font-medium text-[#261E1C] min-w-[24px] text-center">
                                  {item.qty}
                                </span>
                                <button
                                  onClick={() => updateQty(key, item.qty + 1)}
                                  className="px-2 py-1 text-[#261E1C] hover:bg-[#FBE9DF] transition-colors"
                                  aria-label="Increase quantity"
                                >
                                  <Plus size={12} />
                                </button>
                              </div>

                              <span className="text-sm font-medium text-[#261E1C]">
                                {formatINRPrecise(item.price * item.qty)}
                              </span>
                            </div>
                          </div>
                        </motion.li>
                      );
                    })}
                  </AnimatePresence>
                </ul>
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div className="px-6 py-5 bg-[#FBE9DF]/65 border-t border-[#D9BBA8] space-y-3">
                <div className="flex items-baseline justify-between">
                  <span className="text-xs uppercase tracking-[0.18em] text-[#79665D]">Subtotal</span>
                  <span className="font-display text-2xl font-medium text-[#211B1B]">
                    {formatINRPrecise(subtotal)}
                  </span>
                </div>
                <p className="text-[11px] text-[#79665D]">
                  Taxes included. Shipping calculated at checkout.
                </p>
                <div className="grid grid-cols-1 gap-2.5 pt-1">
                  <Link
                    href="/checkout"
                    onClick={closeDrawer}
                    className="vh-btn-primary w-full"
                  >
                    Proceed to Checkout <ArrowRight size={14} strokeWidth={1.6} />
                  </Link>
                  <Link
                    href="/cart"
                    onClick={closeDrawer}
                    className="vh-btn-outline w-full py-2.5"
                  >
                    View Full Cart
                  </Link>
                </div>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
