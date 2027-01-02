export const dynamic = 'force-dynamic';

import { dbConnect } from '@/lib/mongodb';
import Order from '@/models/Order';
import Settings from '@/models/Settings';
import { formatINRPrecise } from '@/lib/utils';
import PrintButton from '@/components/PrintButton';
import BrandLogo from '@/components/BrandLogo';

export default async function InvoicePage({ params }) {
  await dbConnect();
  const order = await Order.findById(params.orderId).lean();
  const settings = await Settings.findOne({ key: 'global' }).lean();

  if (!order) {
    return <div className="p-10 text-center text-sm text-[#79665D]">Invoice not found.</div>;
  }

  const taxBreakdown = order.taxBreakdown || {
    baseAmount: order.subtotal || 0,
    taxAmount: 0,
    inclusiveAmount: order.subtotal || 0,
  };

  const storeName =
    settings?.storeName && !/palaniappa/i.test(settings.storeName)
      ? settings.storeName
      : 'Varam House';
  const address =
    settings?.address && !/palaniappa/i.test(settings.address)
      ? settings.address
      : 'Varam House Boutique Studio, Tamil Nadu, India';

  return (
    <div className="bg-[#FFF8F1] min-h-screen py-10 px-4">
      <div className="max-w-2xl mx-auto p-8 sm:p-12 bg-white border border-[#D9BBA8] rounded-[2px] text-[#261E1C] shadow-soft">
        <div className="flex justify-between items-start gap-6 pb-6 mb-7 border-b border-[#E8D6CB]">
          <div>
            <BrandLogo heightClass="h-12" width={180} height={72} />
            <p className="text-xs text-[#79665D] mt-2 max-w-xs">{address}</p>
            {settings?.whatsapp && (
              <p className="text-xs text-[#79665D] mt-0.5">WhatsApp: +{settings.whatsapp}</p>
            )}
          </div>
          <div className="text-right">
            <p className="vh-eyebrow text-[10px]">Tax Invoice</p>
            <p className="font-display text-2xl text-[#211B1B] mt-1">#{order.orderNumber}</p>
            <p className="text-xs text-[#79665D] mt-0.5">
              {new Date(order.createdAt).toLocaleDateString('en-IN', {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              })}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-6 mb-8 text-sm">
          <div>
            <p className="vh-eyebrow text-[10px] mb-2">Billed To</p>
            <p className="font-medium text-[#211B1B]">{order.customer?.name}</p>
            <p className="text-xs text-[#79665D] mt-0.5">{order.customer?.phone}</p>
            <p className="text-xs text-[#79665D] mt-1">
              {order.shippingAddress?.line1}
              {order.shippingAddress?.line2 ? `, ${order.shippingAddress.line2}` : ''}
            </p>
            <p className="text-xs text-[#79665D]">
              {order.shippingAddress?.city}, {order.shippingAddress?.state} - {order.shippingAddress?.pincode}
            </p>
          </div>
          <div className="text-right">
            <p className="vh-eyebrow text-[10px] mb-2">Payment</p>
            <p className="text-xs text-[#79665D]">
              Method:{' '}
              <span className="text-[#211B1B] font-medium">
                {order.paymentMethod === 'razorpay' ? 'Online Payment' : 'Cash on Delivery'}
              </span>
            </p>
            <p className="text-xs text-[#79665D] mt-1">
              Status: <span className="text-[#211B1B] font-medium capitalize">{order.paymentStatus}</span>
            </p>
          </div>
        </div>

        <table className="w-full text-sm border-collapse mb-8">
          <thead>
            <tr className="border-b border-[#D9BBA8] text-left">
              <th className="py-3 text-[10px] uppercase tracking-[0.18em] text-[#A77B68]">Piece</th>
              <th className="py-3 text-[10px] uppercase tracking-[0.18em] text-[#A77B68]">Variant</th>
              <th className="py-3 text-right text-[10px] uppercase tracking-[0.18em] text-[#A77B68]">Price</th>
              <th className="py-3 text-right text-[10px] uppercase tracking-[0.18em] text-[#A77B68]">Qty</th>
              <th className="py-3 text-right text-[10px] uppercase tracking-[0.18em] text-[#A77B68]">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E8D6CB]">
            {order.items.map((item, i) => (
              <tr key={i}>
                <td className="py-3 font-display text-lg text-[#211B1B]">{item.name}</td>
                <td className="py-3 text-xs text-[#79665D]">{[item.color, item.size].filter(Boolean).join(' / ')}</td>
                <td className="py-3 text-right text-xs text-[#79665D]">{formatINRPrecise(item.price)}</td>
                <td className="py-3 text-right text-xs text-[#79665D]">{item.qty}</td>
                <td className="py-3 text-right font-medium text-[#211B1B]">{formatINRPrecise(item.price * item.qty)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="flex justify-end">
          <div className="w-64 text-xs space-y-2">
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
              <span className="text-[#261E1C]">{formatINRPrecise(order.subtotal)}</span>
            </div>
            {order.discount > 0 && (
              <div className="flex justify-between text-[#A77B68]">
                <span>Discount {order.couponCode ? `(${order.couponCode})` : ''}</span>
                <span>−{formatINRPrecise(order.discount)}</span>
              </div>
            )}
            <div className="flex justify-between text-[#79665D]">
              <span>Shipping</span>
              <span className="text-[#261E1C]">
                {order.shippingFee === 0 ? 'Complimentary' : formatINRPrecise(order.shippingFee)}
              </span>
            </div>
            <div className="flex justify-between pt-3 mt-1 border-t-2 border-[#EFC0AB] text-sm font-semibold text-[#211B1B]">
              <span>Total</span>
              <span className="font-display text-2xl">{formatINRPrecise(order.total)}</span>
            </div>
          </div>
        </div>

        <p className="text-center font-display italic text-lg text-[#79665D] mt-12">
          Thank you for choosing {storeName}
        </p>

        <div className="mt-6 no-print flex justify-center">
          <PrintButton />
        </div>
      </div>
    </div>
  );
}
