'use client';

import { useEffect, useState } from 'react';
import { MessageCircle } from 'lucide-react';
import { FloralDivider } from '@/components/MotionPrimitives';

const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP || '919790908654';
const FALLBACK_PRODUCTS = ['Sarees', 'Kurtis', 'Dresses', 'Ethnic Wear', 'Fusion Wear', 'Other'];

function Field({ error, children }) {
  return (
    <div>
      {children}
      {error && <p className="text-[11px] mt-1 text-[#9C3F2D]">{error}</p>}
    </div>
  );
}

export default function BulkEnquiryPage() {
  const [productTypes, setProductTypes] = useState(FALLBACK_PRODUCTS);
  const [form, setForm] = useState({
    name: '',
    email: '',
    address: '',
    pincode: '',
    phone: '',
    product: '',
    quantity: '',
    message: '',
    agree: false,
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    fetch('/api/categories')
      .then((r) => r.json())
      .then((d) => {
        const names = (d.topLevel || []).map((c) => c.name).filter(Boolean);
        if (names.length) setProductTypes([...names, 'Other']);
      })
      .catch(() => {});
  }, []);

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
    if (errors[field]) setErrors((e) => ({ ...e, [field]: undefined }));
  }

  function validate() {
    const e = {};
    if (!form.name.trim()) e.name = 'Please enter your name';
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) e.email = 'Enter a valid email';
    if (!form.address.trim()) e.address = 'Please enter your address';
    if (!/^\d{6}$/.test(form.pincode.trim())) e.pincode = 'Enter a 6-digit pincode';
    if (!/^\d{10}$/.test(form.phone.replace(/\D/g, '').slice(-10))) e.phone = 'Enter a valid 10-digit phone number';
    if (!form.product) e.product = 'Select a collection';
    if (!form.quantity || Number(form.quantity) < 1) e.quantity = 'Enter the quantity required';
    if (!form.agree) e.agree = 'Please accept the Terms & Privacy Policy';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function onSubmit(ev) {
    ev.preventDefault();
    if (!validate()) return;

    const lines = [
      '*Varam House — Bulk / Bridal Enquiry*',
      '',
      `*Name:* ${form.name.trim()}`,
      `*Email:* ${form.email.trim()}`,
      `*Phone:* ${form.phone.trim()}`,
      `*Address:* ${form.address.trim()}`,
      `*Pincode:* ${form.pincode.trim()}`,
      `*Collection:* ${form.product}`,
      `*Quantity Required:* ${form.quantity}`,
    ];
    if (form.message.trim()) lines.push('', `*Message:* ${form.message.trim()}`);

    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`, '_blank', 'noopener,noreferrer');
  }

  return (
    <div className="bg-[#FFF8F1] min-h-screen py-14 sm:py-20">
      <main className="max-w-xl mx-auto px-5">
        <div className="text-center mb-10">
          <p className="vh-eyebrow">Bespoke &amp; Bulk</p>
          <h1 className="font-display text-4xl sm:text-5xl text-[#211B1B] mt-2">
            Bulk Order Enquiry
          </h1>
          <p className="text-sm text-[#79665D] mt-2">
            Share your requirements and our stylists will reply on WhatsApp.
          </p>
          <FloralDivider className="mt-4" />
        </div>

        <form onSubmit={onSubmit} noValidate className="bg-white border border-[#D9BBA8] p-6 sm:p-9 rounded-[2px] shadow-card space-y-4">
          <Field error={errors.name}>
            <input className="vh-input" placeholder="Full Name *" value={form.name} onChange={(e) => update('name', e.target.value)} />
          </Field>
          <Field error={errors.email}>
            <input type="email" className="vh-input" placeholder="Email Address *" value={form.email} onChange={(e) => update('email', e.target.value)} />
          </Field>
          <Field error={errors.address}>
            <input className="vh-input" placeholder="Full Address *" value={form.address} onChange={(e) => update('address', e.target.value)} />
          </Field>
          <div className="grid sm:grid-cols-2 gap-4">
            <Field error={errors.pincode}>
              <input inputMode="numeric" maxLength={6} className="vh-input" placeholder="Pincode *" value={form.pincode} onChange={(e) => update('pincode', e.target.value.replace(/\D/g, ''))} />
            </Field>
            <Field error={errors.phone}>
              <input type="tel" inputMode="numeric" maxLength={13} className="vh-input" placeholder="Phone Number *" value={form.phone} onChange={(e) => update('phone', e.target.value.replace(/[^\d+\s]/g, ''))} />
            </Field>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <Field error={errors.product}>
              <select className="vh-input" value={form.product} onChange={(e) => update('product', e.target.value)}>
                <option value="">Collection *</option>
                {productTypes.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </Field>
            <Field error={errors.quantity}>
              <input type="number" min="1" inputMode="numeric" className="vh-input" placeholder="Quantity Required *" value={form.quantity} onChange={(e) => update('quantity', e.target.value)} />
            </Field>
          </div>
          <textarea rows={4} className="vh-input resize-none" placeholder="Additional notes, preferred shades or event date..." value={form.message} onChange={(e) => update('message', e.target.value)} />
          <Field error={errors.agree}>
            <label className="flex items-start gap-2.5 text-xs text-[#261E1C] cursor-pointer">
              <input type="checkbox" className="mt-0.5 w-4 h-4 accent-[#211B1B]" checked={form.agree} onChange={(e) => update('agree', e.target.checked)} />
              <span>I agree to the Terms of Service and Privacy Policy.</span>
            </label>
          </Field>
          <button type="submit" className="vh-btn-primary w-full py-3.5">
            <MessageCircle size={15} /> Send Enquiry on WhatsApp
          </button>
        </form>
      </main>
    </div>
  );
}
