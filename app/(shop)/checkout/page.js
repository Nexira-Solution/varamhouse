'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Script from 'next/script';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { ShieldCheck, Lock, ArrowLeft } from 'lucide-react';
import { useCart, cartKey, formatSelections } from '@/components/CartContext';
import { formatINR, formatINRPrecise } from '@/lib/utils';
import { INDIAN_STATES } from '@/lib/indianStates';

function toApiLine(i) {
  return {
    productId: i.productId,
    variantId: i.variantId,
    size: i.size,
    qty: i.qty,
    sleeveType: i.sleeveType || '',
    zipType: i.zipType || '',
    customSelections: i.customSelections || [],
    pantOption: i.pantOption,
    shawlOption: i.shawlOption,
    priceSource: i.priceSource === 'discount' ? 'discount' : 'regular',
    isCombo: i.isCombo || false,
    comboId: i.comboId,
    ...(i.packDetails ? { packDetails: i.packDetails } : {}),
  };
}

export default function CheckoutPage() {
  const {
    items,
    subtotal,
    totalPieces,
    clearCart,
    updateQty,
    removeItem,
    setItemStock,
    taxBreakdown,
    taxLoading,
    taxError,
  } = useCart();
  const router = useRouter();
  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    line1: '',
    line2: '',
    city: '',
    state: '',
    pincode: '',
    landmark: '',
  });

  const [coupon, setCoupon] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState('');
  const [applyingCoupon, setApplyingCoupon] = useState(false);
  const [discount, setDiscount] = useState(0);

  const [paymentMethod, setPaymentMethod] = useState('razorpay');
  const [submitting, setSubmitting] = useState(false);
  const [checkingStock, setCheckingStock] = useState(false);

  const [shipping, setShipping] = useState(null);
  const [freeShippingAbove, setFreeShippingAbove] = useState(null);
  const [shippingLoading, setShippingLoading] = useState(false);
  const [deliverable, setDeliverable] = useState(true);

  const discountedSubtotal = subtotal - discount;
  const total = shipping !== null ? Math.round(discountedSubtotal + shipping) : null;

  const shippingItems = useMemo(
    () =>
      items.map((i) => ({
        productId: i.productId,
        comboId: i.comboId,
        isCombo: i.isCombo || false,
        qty: i.qty,
        packDetails: i.packDetails,
      })),
    [items]
  );

  const fetchShipping = useCallback(async () => {
    setShippingLoading(true);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subtotal: discountedSubtotal,
          totalQty: totalPieces,
          state: form.state,
          items: shippingItems,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setShipping(data.shippingCost);
        setFreeShippingAbove(data.freeShippingAbove);
        setDeliverable(data.deliverable !== false);
      }
    } catch {
      toast.error('Could not calculate shipping');
    } finally {
      setShippingLoading(false);
    }
  }, [discountedSubtotal, totalPieces, form.state, shippingItems]);

  useEffect(() => {
    fetchShipping();
  }, [fetchShipping]);

  const update = (field, value) => setForm((f) => ({ ...f, [field]: value }));

  async function applyCoupon(codeArg) {
    const code = (typeof codeArg === 'string' ? codeArg : coupon).trim();
    if (!code) {
      toast.error('Enter a coupon code');
      return;
    }
    setApplyingCoupon(true);
    try {
      const res = await fetch('/api/coupons/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, subtotal }),
      });
      const data = await res.json();
      if (data.valid) {
        setDiscount(data.discount);
        setAppliedCoupon(code.toUpperCase());
        setCoupon(code.toUpperCase());
        toast.success(data.message);
      } else {
        setDiscount(0);
        setAppliedCoupon('');
        toast.error(data.message || 'Invalid coupon');
      }
    } catch {
      toast.error('Could not apply coupon');
    } finally {
      setApplyingCoupon(false);
    }
  }

  function removeCoupon() {
    setDiscount(0);
    setAppliedCoupon('');
    setCoupon('');
  }

  useEffect(() => {
    if (appliedCoupon) applyCoupon(appliedCoupon);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subtotal]);

  function showOrderError(message, fallback) {
    const msg = message || fallback;
    if (/please select/i.test(msg)) {
      toast.error(`${msg}. Remove this item and add it again with all options selected.`, { duration: 7000 });
    } else {
      toast.error(msg, { duration: 5000 });
    }
  }

  async function validateStockBeforeOrder() {
    setCheckingStock(true);
    try {
      const res = await fetch('/api/cart/validate-stock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: items.map((i) => ({ ...toApiLine(i), name: i.name, packKey: i.packKey })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || 'Could not verify stock');
        return false;
      }
      if (data.valid) return true;

      data.issues.forEach((issue) => {
        const exact = items.find((i) => cartKey(i) === cartKey(issue));
        const loose = items.find(
          (i) =>
            (i.productId || '') === (issue.productId || '') &&
            (i.variantId || '') === (issue.variantId || '') &&
            (i.size || '') === (issue.size || '') &&
            (i.comboId || '') === (issue.comboId || '') &&
            (i.packKey || '') === (issue.packKey || '')
        );
        const key = cartKey(exact || loose || issue);

        if (issue.reason === 'unavailable' || issue.reason === 'out_of_stock') {
          toast.error(`${issue.name || 'An item'} is out of stock and was removed`);
          removeItem(key);
        } else if (issue.reason === 'insufficient_stock') {
          toast.error(`Only ${issue.availableStock} left — quantity adjusted`);
          updateQty(key, issue.availableStock);
          setItemStock(key, issue.availableStock);
        } else if (issue.reason === 'options_required' || issue.reason === 'discount_ended') {
          toast.error(`${issue.name || 'An item'} needs to be added again from the product page.`, { duration: 6000 });
          removeItem(key);
        }
      });
      return false;
    } catch {
      toast.error('Could not verify stock');
      return false;
    } finally {
      setCheckingStock(false);
    }
  }

  async function placeOrder() {
    if (submitting) return;
    if (!form.name || !form.phone || !form.line1 || !form.city || !form.state || !form.pincode) {
      toast.error('Please fill all required shipping details');
      return;
    }
    if (!deliverable) {
      toast.error(`Sorry, we don't deliver to ${form.state} yet`);
      return;
    }
    if (items.length === 0) {
      toast.error('Your shopping bag is empty');
      return;
    }
    if (taxLoading || !taxBreakdown || taxError) {
      toast.error(taxError || 'Tax breakdown is still calculating');
      return;
    }
    if (shipping === null) {
      toast.error('Shipping is still calculating');
      return;
    }

    setSubmitting(true);
    const stockOk = await validateStockBeforeOrder();
    if (!stockOk) {
      setSubmitting(false);
      return;
    }

    const orderItems = items.map(toApiLine);

    try {
      if (paymentMethod === 'razorpay') {
        if (typeof window === 'undefined' || !window.Razorpay) {
          toast.error('Payment window is still loading. Please try again.');
          setSubmitting(false);
          return;
        }

        const orderRes = await fetch('/api/payment/create-order', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            items: orderItems,
            customer: { name: form.name, phone: form.phone, email: form.email },
            shippingAddress: form,
            couponCode: appliedCoupon,
            expectedTotal: total,
          }),
        });
        const orderData = await orderRes.json();
        if (!orderRes.ok) {
          showOrderError(orderData.error, 'Payment gateway error');
          if (orderRes.status === 409) fetchShipping();
          setSubmitting(false);
          return;
        }

        const rzp = new window.Razorpay({
          key: orderData.keyId,
          amount: orderData.order.amount,
          currency: 'INR',
          name: 'Varam House',
          image: '/logo.png?v=varam',
          order_id: orderData.order.id,
          prefill: { name: form.name, contact: form.phone, email: form.email },
          theme: { color: '#211B1B' },
          handler: async function (response) {
            try {
              const finalRes = await fetch('/api/orders', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  items: orderItems,
                  customer: { name: form.name, phone: form.phone, email: form.email },
                  shippingAddress: form,
                  couponCode: appliedCoupon,
                  paymentMethod: 'razorpay',
                  razorpayOrderId: response.razorpay_order_id,
                  razorpayPaymentId: response.razorpay_payment_id,
                  razorpaySignature: response.razorpay_signature,
                }),
              });
              const finalData = await finalRes.json();
              if (finalRes.ok) {
                clearCart();
                router.push(`/order-success/${finalData.order._id}`);
                return;
              }
            } catch {
              // fallback message
            } finally {
              setSubmitting(false);
            }
            toast.error(`Payment received — confirming order. Reference: ${response.razorpay_payment_id}`, { duration: 8000 });
            clearCart();
            router.push('/');
          },
          modal: { ondismiss: () => setSubmitting(false) },
        });

        rzp.on?.('payment.failed', (resp) => {
          toast.error(resp?.error?.description || 'Payment failed');
          setSubmitting(false);
        });
        rzp.open();
      } else {
        const res = await fetch('/api/orders', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            items: orderItems,
            customer: { name: form.name, phone: form.phone, email: form.email },
            shippingAddress: form,
            couponCode: appliedCoupon,
            paymentMethod: 'cod',
          }),
        });
        const data = await res.json();
        if (res.ok) {
          clearCart();
          router.push(`/order-success/${data.order._id}`);
        } else {
          showOrderError(data.error, 'Could not place order');
        }
        setSubmitting(false);
      }
    } catch {
      toast.error('Something went wrong. Please try again.');
      setSubmitting(false);
    }
  }

  const placeOrderDisabled =
    submitting || shippingLoading || checkingStock || applyingCoupon || taxLoading || !taxBreakdown || !!taxError || shipping === null || !deliverable;

  const amountToFreeShipping =
    freeShippingAbove !== null && freeShippingAbove > 0 ? freeShippingAbove - discountedSubtotal : 0;

  return (
    <div className="bg-[#FFF8F1] min-h-screen py-10 sm:py-16">
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="afterInteractive" />

      <div className="max-w-[1180px] mx-auto px-5 sm:px-8">
        <div className="flex items-center justify-between mb-10 pb-6 border-b border-[#E8D6CB]">
          <div>
            <Link href="/cart" className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.18em] text-[#79665D] hover:text-[#211B1B] mb-2">
              <ArrowLeft size={12} /> Return to Bag
            </Link>
            <h1 className="font-display text-3xl sm:text-5xl text-[#211B1B]">Checkout</h1>
          </div>
          <div className="hidden sm:flex items-center gap-2 text-xs text-[#79665D]">
            <Lock size={14} className="text-[#A77B68]" /> Secure Boutique Checkout
          </div>
        </div>

        {deliverable && shipping !== null && shipping > 0 && amountToFreeShipping > 0 && (
          <div className="mb-8 px-5 py-3 bg-[#FBE9DF] border border-[#D9BBA8] text-xs text-[#261E1C] rounded-[2px]">
            Add <strong className="text-[#211B1B]">{formatINR(amountToFreeShipping)}</strong> more to enjoy{' '}
            <strong>complimentary shipping</strong>.
          </div>
        )}

        {!deliverable && form.state && (
          <div className="mb-8 px-5 py-3 bg-[#FBEAE6] border border-[#E0B0A4] text-xs text-[#9C3F2D] rounded-[2px]">
            Sorry, we do not currently deliver to <strong>{form.state}</strong>.
          </div>
        )}

        <div className="grid lg:grid-cols-12 gap-10 items-start">
          {/* Left Form */}
          <div className="lg:col-span-7 space-y-8">
            <section className="bg-white border border-[#E8D6CB] p-6 sm:p-8 rounded-[2px]">
              <p className="vh-eyebrow text-[10px] mb-5">01 · Contact &amp; Shipping Address</p>
              <div className="space-y-4">
                <input placeholder="Full Name *" autoComplete="name" value={form.name} onChange={(e) => update('name', e.target.value)} className="vh-input" />
                <div className="grid sm:grid-cols-2 gap-4">
                  <input placeholder="Phone Number *" type="tel" inputMode="numeric" autoComplete="tel" value={form.phone} onChange={(e) => update('phone', e.target.value)} className="vh-input" />
                  <input placeholder="Email Address (optional)" type="email" autoComplete="email" value={form.email} onChange={(e) => update('email', e.target.value)} className="vh-input" />
                </div>
                <input placeholder="Address Line 1 *" autoComplete="address-line1" value={form.line1} onChange={(e) => update('line1', e.target.value)} className="vh-input" />
                <input placeholder="Apartment, Suite, or Area (optional)" autoComplete="address-line2" value={form.line2} onChange={(e) => update('line2', e.target.value)} className="vh-input" />
                <div className="grid sm:grid-cols-2 gap-4">
                  <input placeholder="City *" autoComplete="address-level2" value={form.city} onChange={(e) => update('city', e.target.value)} className="vh-input" />
                  <select autoComplete="address-level1" value={form.state} onChange={(e) => update('state', e.target.value)} className="vh-input">
                    <option value="">Select State *</option>
                    {INDIAN_STATES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <input placeholder="Pincode *" inputMode="numeric" maxLength={6} autoComplete="postal-code" value={form.pincode} onChange={(e) => update('pincode', e.target.value)} className="vh-input" />
                  <input placeholder="Landmark (optional)" value={form.landmark} onChange={(e) => update('landmark', e.target.value)} className="vh-input" />
                </div>
              </div>
            </section>

            <section className="bg-white border border-[#E8D6CB] p-6 sm:p-8 rounded-[2px]">
              <p className="vh-eyebrow text-[10px] mb-5">02 · Payment Method</p>
              <label className="flex items-center gap-3.5 p-4 border border-[#D9BBA8] bg-[#FBE9DF]/40 rounded-[2px] cursor-pointer">
                <input
                  type="radio"
                  checked={paymentMethod === 'razorpay'}
                  onChange={() => setPaymentMethod('razorpay')}
                  style={{ accentColor: '#211B1B' }}
                  className="w-4 h-4"
                />
                <div>
                  <p className="text-sm font-medium text-[#211B1B]">Pay Online via Razorpay</p>
                  <p className="text-xs text-[#79665D] mt-0.5">UPI, Credit / Debit Cards, Netbanking &amp; Wallets</p>
                </div>
              </label>
            </section>
          </div>

          {/* Right Summary */}
          <aside className="lg:col-span-5 bg-white border border-[#D9BBA8] p-6 sm:p-8 rounded-[2px] lg:sticky lg:top-28">
            <p className="vh-eyebrow text-[10px] mb-5">Order Summary</p>

            <div className="space-y-3 max-h-60 overflow-y-auto pr-1 divide-y divide-[#E8D6CB]/70">
              {items.map((i) => {
                const selText = formatSelections(i);
                return (
                  <div key={cartKey(i)} className="flex justify-between gap-3 pt-3 first:pt-0 text-sm">
                    <div className="min-w-0">
                      <p className="font-display text-lg text-[#211B1B] truncate">{i.name}</p>
                      <p className="text-xs text-[#79665D]">
                        {[i.color, i.packDetails ? '' : i.size, `Qty ${i.qty}`].filter(Boolean).join(' · ')}
                      </p>
                      {selText && <p className="text-[11px] text-[#A77B68]">{selText}</p>}
                    </div>
                    <span className="text-sm font-medium text-[#211B1B] shrink-0">
                      {formatINRPrecise(i.price * i.qty)}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Coupon */}
            <div className="mt-6 pt-5 border-t border-[#E8D6CB]">
              <div className="flex gap-2">
                <input
                  placeholder="Privilege / Coupon Code"
                  value={coupon}
                  disabled={Boolean(appliedCoupon) || applyingCoupon}
                  onChange={(e) => setCoupon(e.target.value.toUpperCase())}
                  className="vh-input uppercase"
                />
                {appliedCoupon ? (
                  <button type="button" onClick={removeCoupon} className="vh-btn-outline px-4 py-2 text-[10.5px]">
                    Remove
                  </button>
                ) : (
                  <button type="button" onClick={() => applyCoupon()} disabled={applyingCoupon || !coupon.trim()} className="vh-btn-outline px-5 py-2 text-[10.5px]">
                    {applyingCoupon ? '…' : 'Apply'}
                  </button>
                )}
              </div>
              {appliedCoupon && (
                <p className="text-xs text-[#A77B68] mt-2">
                  Code {appliedCoupon} applied — you save {formatINR(discount)}.
                </p>
              )}
            </div>

            <div className="mt-5 pt-5 border-t border-[#E8D6CB] space-y-2.5 text-sm">
              {taxError ? (
                <p className="text-[#B0503A] text-xs">{taxError}</p>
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
                  <div className="flex justify-between text-[#79665D]">
                    <span>Subtotal (incl. tax)</span>
                    <span className="text-[#261E1C]">{formatINRPrecise(subtotal)}</span>
                  </div>
                </>
              )}
              {discount > 0 && (
                <div className="flex justify-between text-[#A77B68]">
                  <span>Discount</span>
                  <span>−{formatINR(discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#79665D]">
                <span>Shipping</span>
                <span className="text-[#261E1C]">
                  {shippingLoading ? 'Calculating…' : shipping === 0 ? 'Complimentary' : shipping !== null ? formatINR(shipping) : '—'}
                </span>
              </div>
            </div>

            <div className="mt-5 pt-5 border-t border-[#D9BBA8] flex items-baseline justify-between">
              <span className="text-xs uppercase tracking-[0.2em] text-[#261E1C] font-medium">Total Payable</span>
              <span className="font-display text-3xl text-[#211B1B] font-medium">
                {deliverable && total !== null ? formatINRPrecise(total) : '—'}
              </span>
            </div>

            <button onClick={placeOrder} disabled={placeOrderDisabled} className="vh-btn-primary w-full mt-6 py-4">
              {submitting
                ? checkingStock
                  ? 'Verifying Availability…'
                  : 'Placing Order…'
                : total !== null
                  ? `Place Order · ${formatINR(total)}`
                  : 'Place Order'}
            </button>

            <p className="mt-4 flex items-center justify-center gap-1.5 text-[11px] text-[#79665D]">
              <ShieldCheck size={13} className="text-[#A77B68]" /> Encrypted &amp; Verified Checkout
            </p>
          </aside>
        </div>
      </div>
    </div>
  );
}
