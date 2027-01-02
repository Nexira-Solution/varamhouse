'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Trash2, ShoppingBag, Plus, Minus, ArrowRight } from 'lucide-react';
import { useCart, cartKey, formatSelections } from '@/components/CartContext';
import { formatINRPrecise } from '@/lib/utils';
import { FloralDivider } from '@/components/MotionPrimitives';

export default function CartPage() {
  const { items, updateQty, removeItem, subtotal, taxBreakdown, taxLoading, taxError } = useCart();

  if (items.length === 0) {
    return (
      <div className="bg-[#FFF8F1] min-h-[70vh] flex flex-col items-center justify-center px-5 py-24 text-center">
        <div className="w-20 h-20 rounded-full bg-[#FBE9DF] border border-[#D9BBA8] flex items-center justify-center mb-6">
          <ShoppingBag size={28} strokeWidth={1.3} className="text-[#A77B68]" />
        </div>
        <h1 className="font-display text-4xl text-[#211B1B]">Your Shopping Bag Is Empty</h1>
        <p className="text-sm text-[#79665D] mt-2 max-w-sm">
          Explore our curated collections and discover something timeless for your wardrobe.
        </p>
        <Link href="/products" className="vh-btn-primary mt-8">
          Explore Collections <ArrowRight size={14} />
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-[#FFF8F1] min-h-screen py-12 sm:py-16">
      <div className="max-w-[1240px] mx-auto px-5 sm:px-8">
        <div className="text-center mb-12">
          <p className="vh-eyebrow">Boutique Selection</p>
          <h1 className="font-display text-4xl sm:text-5xl text-[#211B1B] mt-2">
            Your Shopping Bag
          </h1>
          <FloralDivider className="mt-4" />
        </div>

        <div className="grid lg:grid-cols-12 gap-10 items-start">
          {/* Bag Items */}
          <div className="lg:col-span-8 bg-white border border-[#E8D6CB] rounded-[2px] divide-y divide-[#E8D6CB]">
            {items.map((item) => {
              const key = cartKey(item);
              const selText = formatSelections(item);
              const legacy = [item.sleeveType, item.zipType].filter(Boolean).join(' · ');
              const details = [selText, legacy].filter(Boolean).join(' · ');

              return (
                <div key={key} className="flex gap-4 sm:gap-6 p-5 sm:p-6">
                  <div className="relative shrink-0 w-20 h-28 sm:w-24 sm:h-32 overflow-hidden bg-[#FBE9DF] border border-[#E8D6CB] rounded-[2px]">
                    <Image
                      src={item.image || '/placeholder.png'}
                      alt={item.name}
                      fill
                      sizes="96px"
                      className="object-cover"
                    />
                  </div>

                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="font-display text-xl sm:text-2xl text-[#211B1B] leading-snug">
                          {item.name}
                        </p>
                        <p className="text-xs text-[#79665D] mt-1">
                          Shade: {item.color}
                          {item.size ? ` · Size: ${item.size}` : ''}
                        </p>
                        {details && <p className="text-xs text-[#79665D] mt-0.5">{details}</p>}
                        {item.isCombo && item.pieces > 1 && (
                          <p className="text-xs text-[#A77B68] mt-0.5">
                            {item.pieces} pieces{item.qty > 1 ? ` each · ${item.qty * item.pieces} total` : ''}
                          </p>
                        )}
                      </div>
                      <p className="text-sm sm:text-base font-medium text-[#211B1B] shrink-0">
                        {formatINRPrecise(item.price * item.qty)}
                      </p>
                    </div>

                    <div className="flex items-center justify-between mt-4">
                      <div className="inline-flex items-center border border-[#D9BBA8] bg-[#FFF8F1] rounded-[2px]">
                        <button
                          onClick={() => updateQty(key, item.qty - 1)}
                          className="px-2.5 py-1.5 text-[#261E1C] hover:bg-[#FBE9DF] transition-colors"
                          aria-label="Decrease quantity"
                        >
                          <Minus size={12} />
                        </button>
                        <span className="px-3.5 text-xs font-medium text-[#211B1B]">{item.qty}</span>
                        <button
                          onClick={() => updateQty(key, item.qty + 1)}
                          className="px-2.5 py-1.5 text-[#261E1C] hover:bg-[#FBE9DF] transition-colors"
                          aria-label="Increase quantity"
                        >
                          <Plus size={12} />
                        </button>
                      </div>

                      <button
                        onClick={() => removeItem(key)}
                        className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.16em] text-[#79665D] hover:text-[#B0503A] transition-colors"
                      >
                        <Trash2 size={13} strokeWidth={1.5} /> Remove
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Order Summary */}
          <aside className="lg:col-span-4 bg-white border border-[#D9BBA8] p-6 sm:p-7 rounded-[2px] lg:sticky lg:top-28">
            <p className="vh-eyebrow text-[10px] mb-5">Order Summary</p>

            <div className="space-y-3 text-sm">
              {taxError ? (
                <p role="alert" className="text-[#B0503A] text-xs">{taxError}</p>
              ) : taxLoading || !taxBreakdown ? (
                <p className="text-[#79665D] text-xs">Calculating taxes…</p>
              ) : (
                <>
                  <div className="flex justify-between text-[#79665D]">
                    <span>Amount (excl. tax)</span>
                    <span className="text-[#261E1C]">{formatINRPrecise(taxBreakdown.baseAmount)}</span>
                  </div>
                  <div className="flex justify-between text-[#79665D]">
                    <span>Tax</span>
                    <span className="text-[#261E1C]">{formatINRPrecise(taxBreakdown.taxAmount)}</span>
                  </div>
                  <div className="flex justify-between pt-3 border-t border-[#E8D6CB]">
                    <span className="text-[#79665D]">Subtotal (incl. tax)</span>
                    <span className="font-display text-2xl text-[#211B1B]">{formatINRPrecise(subtotal)}</span>
                  </div>
                </>
              )}
              <div className="flex justify-between text-[#79665D]">
                <span>Shipping</span>
                <span className="text-xs">Calculated at checkout</span>
              </div>
            </div>

            <Link href="/checkout" className="vh-btn-primary w-full mt-7">
              Proceed to Checkout <ArrowRight size={14} />
            </Link>
            <Link href="/products" className="vh-btn-outline w-full mt-3 py-2.5">
              Continue Shopping
            </Link>
          </aside>
        </div>
      </div>
    </div>
  );
}
