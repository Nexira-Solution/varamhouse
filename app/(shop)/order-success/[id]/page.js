'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { CheckCircle2, ArrowRight } from 'lucide-react';
import { formatINRPrecise } from '@/lib/utils';
import { FloralDivider } from '@/components/MotionPrimitives';

export default function OrderSuccessPage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);

  useEffect(() => {
    fetch(`/api/orders/${id}`)
      .then((r) => r.json())
      .then((d) => setOrder(d.order))
      .catch(() => {});
  }, [id]);

  if (!order) {
    return (
      <div className="bg-[#FFF8F1] min-h-[70vh] flex items-center justify-center text-sm text-[#79665D]">
        Preparing your confirmation…
      </div>
    );
  }

  return (
    <div className="bg-[#FFF8F1] min-h-[75vh] py-20 px-5">
      <div className="max-w-lg mx-auto bg-white border border-[#D9BBA8] p-8 sm:p-12 rounded-[2px] text-center shadow-soft">
        <div className="w-16 h-16 rounded-full bg-[#FBE9DF] border border-[#EFC0AB] flex items-center justify-center mx-auto mb-5">
          <CheckCircle2 size={28} strokeWidth={1.5} className="text-[#A77B68]" />
        </div>

        <p className="vh-eyebrow text-[10px]">Thank You</p>
        <h1 className="font-display text-4xl text-[#211B1B] mt-2">Order Confirmed</h1>
        <p className="text-xs text-[#79665D] mt-2">
          Reference <strong className="text-[#211B1B]">#{order.orderNumber}</strong>
        </p>
        <FloralDivider className="my-6" />

        <div className="space-y-2 text-sm text-left">
          <div className="flex justify-between text-[#79665D]">
            <span>Amount (excl. tax)</span>
            <span className="text-[#261E1C]">{formatINRPrecise(order.taxBreakdown?.baseAmount ?? order.subtotal)}</span>
          </div>
          <div className="flex justify-between text-[#79665D]">
            <span>Tax</span>
            <span className="text-[#261E1C]">{formatINRPrecise(order.taxBreakdown?.taxAmount || 0)}</span>
          </div>
          {order.discount > 0 && (
            <div className="flex justify-between text-[#A77B68]">
              <span>Discount</span>
              <span>−{formatINRPrecise(order.discount)}</span>
            </div>
          )}
          <div className="flex justify-between text-[#79665D]">
            <span>Shipping</span>
            <span>{order.shippingFee ? formatINRPrecise(order.shippingFee) : 'Complimentary'}</span>
          </div>
          <div className="flex justify-between pt-3 border-t border-[#E8D6CB] font-medium text-[#211B1B]">
            <span>Grand Total</span>
            <span className="font-display text-2xl">{formatINRPrecise(order.total)}</span>
          </div>
        </div>

        <p className="text-xs text-[#79665D] mt-6">
          Updates will be shared to {order.customer?.phone}.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center mt-8">
          <Link href={`/invoice/${order._id}`} className="vh-btn-outline flex-1">
            View Invoice
          </Link>
          <Link href="/products" className="vh-btn-primary flex-1">
            Continue Shopping <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </div>
  );
}
