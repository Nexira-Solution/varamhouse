'use client';

import { useState } from 'react';
import Image from 'next/image';
import toast from 'react-hot-toast';
import { Package, Phone, Truck, Star, X, Loader2, ImagePlus, CheckCircle2 } from 'lucide-react';
import { formatINRPrecise } from '@/lib/utils';
import { FloralDivider } from '@/components/MotionPrimitives';

const STATUS_BADGE = {
  placed: 'bg-[#FBE9DF] text-[#79665D] border-[#D9BBA8]',
  confirmed: 'bg-[#F7D5C5] text-[#211B1B] border-[#EFC0AB]',
  packed: 'bg-[#F7D5C5] text-[#211B1B] border-[#EFC0AB]',
  shipped: 'bg-[#211B1B] text-[#EFC0AB] border-[#211B1B]',
  delivered: 'bg-[#E9EFE6] text-[#3E5A36] border-[#C6D5C0]',
  cancelled: 'bg-[#FBEAE6] text-[#9C3F2D] border-[#E4B8AD]',
  returned: 'bg-[#F3EDE8] text-[#79665D] border-[#D9BBA8]',
};

function ReviewForm({ order, item, phone, onDone }) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [images, setImages] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function handleImageUpload(e) {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setUploading(true);
    try {
      const urls = [];
      for (const file of files) {
        const fd = new FormData();
        fd.append('file', file);
        const res = await fetch('/api/upload', { method: 'POST', body: fd });
        const data = await res.json();
        const url = data.url || data.secure_url;
        if (url) urls.push(url);
      }
      setImages((prev) => [...prev, ...urls]);
    } catch {
      toast.error('Image upload failed');
    } finally {
      setUploading(false);
    }
  }

  async function submit() {
    setSubmitting(true);
    try {
      const res = await fetch(`/api/orders/${order._id}/review`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, productId: item.product, rating, comment, images }),
      });
      const data = await res.json();
      if (res.ok) {
        toast.success('Thank you for sharing your review!');
        onDone();
      } else {
        toast.error(data.error || 'Could not submit review');
      }
    } catch {
      toast.error('Network error');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="p-4 mt-3 bg-[#FBE9DF]/60 border border-[#D9BBA8] rounded-[2px]">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-medium text-[#211B1B]">Rate {item.name}</span>
        <button onClick={onDone} type="button" className="text-[#79665D] hover:text-[#211B1B]">
          <X size={14} />
        </button>
      </div>
      <div className="flex gap-1.5 mb-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <button key={i} type="button" onClick={() => setRating(i + 1)}>
            <Star
              size={18}
              style={{
                color: i < rating ? '#A77B68' : '#D9BBA8',
                fill: i < rating ? '#EFC0AB' : 'transparent',
              }}
            />
          </button>
        ))}
      </div>
      <textarea
        rows={2}
        placeholder="Share your thoughts on the fabric, fit, and drape..."
        className="vh-input mb-3"
        value={comment}
        onChange={(e) => setComment(e.target.value)}
      />
      <div className="flex flex-wrap gap-2 mb-3">
        {images.map((url, i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={i} src={url} alt="" className="w-12 h-12 object-cover rounded-[2px] border border-[#D9BBA8]" />
        ))}
        <label className="w-12 h-12 flex items-center justify-center cursor-pointer border border-dashed border-[#A77B68] rounded-[2px] text-[#A77B68] hover:bg-white">
          {uploading ? <Loader2 size={14} className="animate-spin" /> : <ImagePlus size={15} />}
          <input type="file" accept="image/*" multiple className="hidden" onChange={handleImageUpload} disabled={uploading} />
        </label>
      </div>
      <button onClick={submit} disabled={submitting} className="vh-btn-primary py-2 px-5 text-[10.5px]">
        {submitting ? 'Submitting…' : 'Submit Review'}
      </button>
    </div>
  );
}

export default function OrdersPage() {
  const [phone, setPhone] = useState('');
  const [orders, setOrders] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [reviewedMap, setReviewedMap] = useState({});
  const [openReview, setOpenReview] = useState(null);

  async function fetchReviewedMap(orderList) {
    const map = {};
    await Promise.all(
      orderList
        .filter((o) => o.status === 'delivered')
        .map(async (o) => {
          const res = await fetch(`/api/reviews?orderId=${o._id}`);
          const data = await res.json();
          map[o._id] = new Set(data.reviewedProductIds || []);
        })
    );
    setReviewedMap(map);
  }

  async function handleLookup(e) {
    e.preventDefault();
    const cleaned = phone.replace(/\D/g, '').slice(-10);
    if (cleaned.length !== 10) {
      setError('Enter a valid 10-digit phone number');
      return;
    }
    setError('');
    setLoading(true);
    setOrders(null);
    try {
      const res = await fetch('/api/orders/by-phone', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: cleaned }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not retrieve orders');
        return;
      }
      setOrders(data.orders || []);
      fetchReviewedMap(data.orders || []);
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  function markReviewed(orderId, productId) {
    setReviewedMap((prev) => ({
      ...prev,
      [orderId]: new Set([...(prev[orderId] || []), productId]),
    }));
    setOpenReview(null);
  }

  return (
    <div className="bg-[#FFF8F1] min-h-[75vh] py-14 sm:py-20">
      <div className="max-w-2xl mx-auto px-5 sm:px-8">
        <div className="text-center mb-10">
          <p className="vh-eyebrow">Client Account</p>
          <h1 className="font-display text-4xl sm:text-5xl text-[#211B1B] mt-2">
            Orders &amp; Tracking
          </h1>
          <p className="text-sm text-[#79665D] mt-2">
            Enter the mobile number used at checkout to view your order history and tracking status.
          </p>
          <FloralDivider className="mt-4" />
        </div>

        <form onSubmit={handleLookup} className="flex flex-col sm:flex-row gap-3 mb-3">
          <div className="relative flex-1">
            <Phone size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A77B68]" />
            <input
              type="tel"
              inputMode="numeric"
              maxLength={10}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="10-digit mobile number"
              className="vh-input pl-11 py-3.5"
            />
          </div>
          <button type="submit" disabled={loading} className="vh-btn-primary whitespace-nowrap">
            {loading ? 'Searching…' : 'Find Orders'}
          </button>
        </form>

        {error && <p className="text-xs text-[#9C3F2D] mt-2">{error}</p>}

        {orders !== null && orders.length === 0 && !error && (
          <div className="text-center py-20 bg-white border border-[#E8D6CB] mt-8 rounded-[2px]">
            <Package size={28} strokeWidth={1.3} className="mx-auto text-[#A77B68] mb-3" />
            <p className="font-display text-2xl text-[#261E1C]">No orders found for this number</p>
          </div>
        )}

        <div className="space-y-5 mt-8">
          {orders?.map((o) => (
            <div key={o._id} className="bg-white border border-[#D9BBA8] p-6 rounded-[2px] shadow-card">
              <div className="flex items-center justify-between pb-4 border-b border-[#E8D6CB]">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.2em] text-[#79665D]">Order Reference</p>
                  <p className="font-display text-xl text-[#211B1B]">#{o.orderNumber}</p>
                </div>
                <span className={`px-3 py-1 text-[10px] font-medium uppercase tracking-[0.16em] border rounded-[2px] ${STATUS_BADGE[o.status] || STATUS_BADGE.placed}`}>
                  {o.status}
                </span>
              </div>

              <div className="divide-y divide-[#E8D6CB]/70 my-3">
                {o.items.map((it, i) => {
                  const reviewKey = `${o._id}-${it.product}`;
                  const alreadyReviewed = reviewedMap[o._id]?.has(String(it.product));
                  const canReview = o.status === 'delivered' && it.product && !it.isCombo;

                  return (
                    <div key={i} className="py-3">
                      <div className="flex items-center gap-3.5">
                        <div className="relative w-14 h-16 shrink-0 overflow-hidden bg-[#FBE9DF] border border-[#E8D6CB] rounded-[2px]">
                          {it.image && <Image src={it.image} alt={it.name} fill className="object-cover" />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-display text-lg text-[#211B1B] truncate">{it.name}</p>
                          <p className="text-xs text-[#79665D]">Qty {it.qty}</p>
                        </div>
                        {canReview &&
                          (alreadyReviewed ? (
                            <span className="inline-flex items-center gap-1 text-[11px] text-[#3E5A36]">
                              <CheckCircle2 size={13} /> Reviewed
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setOpenReview(openReview === reviewKey ? null : reviewKey)}
                              className="inline-flex items-center gap-1 text-[11px] uppercase tracking-[0.14em] text-[#A77B68] hover:text-[#211B1B]"
                            >
                              <Star size={12} /> Rate
                            </button>
                          ))}
                      </div>
                      {openReview === reviewKey && (
                        <ReviewForm
                          order={o}
                          item={it}
                          phone={phone.replace(/\D/g, '').slice(-10)}
                          onDone={() => markReviewed(o._id, it.product)}
                        />
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="pt-4 border-t border-[#E8D6CB] space-y-1.5 text-sm">
                <div className="flex justify-between text-[#79665D]">
                  <span>Subtotal</span>
                  <span>{formatINRPrecise(o.subtotal)}</span>
                </div>
                {o.discount > 0 && (
                  <div className="flex justify-between text-[#A77B68]">
                    <span>Discount</span>
                    <span>−{formatINRPrecise(o.discount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-[#79665D]">
                  <span>Shipping</span>
                  <span>{o.shippingFee ? formatINRPrecise(o.shippingFee) : 'Complimentary'}</span>
                </div>
                <div className="flex justify-between pt-2 border-t border-[#E8D6CB] font-medium text-[#211B1B]">
                  <span>Grand Total</span>
                  <span className="font-display text-2xl">{formatINRPrecise(o.total)}</span>
                </div>
              </div>

              {o.courier?.trackingId && (
                <div className="mt-4 px-3.5 py-2.5 bg-[#FBE9DF]/60 border border-[#D9BBA8] rounded-[2px] flex items-center gap-2 text-xs text-[#261E1C]">
                  <Truck size={14} className="text-[#A77B68]" />
                  <span>{o.courier.partner} · Tracking ID: <strong>{o.courier.trackingId}</strong></span>
                </div>
              )}

              <p className="text-[11px] text-[#79665D] mt-3">
                Placed on {new Date(o.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
