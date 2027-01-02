'use client';

import { useState } from 'react';
import toast from 'react-hot-toast';
import { MapPin, Phone, Mail, MessageCircle, ArrowRight } from 'lucide-react';
import { FloralDivider } from '@/components/MotionPrimitives';

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', message: '' });

  function handleSubmit(e) {
    e.preventDefault();
    const lines = [
      'Hi Varam House, I have an enquiry from the website.',
      `Name: ${form.name}`,
      form.phone && `Phone: ${form.phone}`,
      form.email && `Email: ${form.email}`,
      `Message: ${form.message}`,
    ].filter(Boolean);
    const whatsapp = '919790908654';
    window.open(`https://wa.me/${whatsapp}?text=${encodeURIComponent(lines.join('\n'))}`, '_blank', 'noopener,noreferrer');
    toast.success('Opening WhatsApp to connect with our team');
    setForm({ name: '', email: '', phone: '', message: '' });
  }

  return (
    <div className="bg-[#FFF8F1] min-h-screen">
      <section className="bg-[#211B1B] text-[#FFF8F1] py-16 sm:py-20 border-b border-[#EFC0AB]/20">
        <div className="max-w-3xl mx-auto px-5 text-center">
          <p className="text-[10.5px] font-medium tracking-[0.26em] uppercase text-[#EFC0AB]">
            Get in Touch
          </p>
          <h1 className="font-display text-4xl sm:text-6xl mt-3">Contact Us</h1>
          <p className="text-sm text-[#E8C8B4]/85 mt-3">
            Styling consultations, order assistance, bridal &amp; bulk enquiries — we&rsquo;re here to help.
          </p>
          <FloralDivider tone="dark" className="mt-5" />
        </div>
      </section>

      <section className="max-w-[1160px] mx-auto px-5 sm:px-8 py-16 sm:py-24">
        <div className="grid lg:grid-cols-12 gap-12">
          {/* Contact Details */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <p className="vh-eyebrow">Boutique Desk</p>
              <h2 className="font-display text-4xl text-[#211B1B] mt-2">
                We&rsquo;d Love to Hear From You
              </h2>
              <p className="text-sm text-[#79665D] mt-3 leading-relaxed">
                Reach out for sizing guidance, fabric details, custom styling, or tracking updates. Our team typically responds within a few hours.
              </p>
            </div>

            <div className="space-y-5 pt-4 border-t border-[#E8D6CB]">
              <div className="flex items-start gap-3.5">
                <span className="w-10 h-10 rounded-full bg-[#FBE9DF] border border-[#D9BBA8] flex items-center justify-center text-[#A77B68] shrink-0">
                  <MapPin size={16} strokeWidth={1.5} />
                </span>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#261E1C]">Studio</p>
                  <p className="text-sm text-[#79665D] mt-1 leading-relaxed">
                    No.32, 7th Main Road, 3rd Cross Street, ICL Home Town, Noombal, Chennai - 600077
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3.5">
                <span className="w-10 h-10 rounded-full bg-[#FBE9DF] border border-[#D9BBA8] flex items-center justify-center text-[#A77B68] shrink-0">
                  <Phone size={16} strokeWidth={1.5} />
                </span>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#261E1C]">Phone / WhatsApp</p>
                  <p className="text-sm text-[#79665D] mt-1">+91 9790908654 · Mon – Sat, 10 AM – 7 PM IST</p>
                </div>
              </div>
              <div className="flex items-start gap-3.5">
                <span className="w-10 h-10 rounded-full bg-[#FBE9DF] border border-[#D9BBA8] flex items-center justify-center text-[#A77B68] shrink-0">
                  <Mail size={16} strokeWidth={1.5} />
                </span>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#261E1C]">Email</p>
                  <p className="text-sm text-[#79665D] mt-1">archana90biotech@gmail.com</p>
                </div>
              </div>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="lg:col-span-7 bg-white border border-[#D9BBA8] p-7 sm:p-10 rounded-[2px] shadow-card space-y-5">
            <p className="vh-eyebrow text-[10px]">Send a Message</p>
            <div className="grid sm:grid-cols-2 gap-4">
              <input
                required
                placeholder="Full Name *"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                className="vh-input"
              />
              <input
                type="tel"
                placeholder="Phone Number"
                value={form.phone}
                onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                className="vh-input"
              />
            </div>
            <input
              type="email"
              placeholder="Email Address"
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              className="vh-input"
            />
            <textarea
              required
              rows={5}
              placeholder="How can we assist you? *"
              value={form.message}
              onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
              className="vh-input resize-none"
            />
            <button type="submit" className="vh-btn-primary w-full sm:w-auto">
              <MessageCircle size={15} /> Send Enquiry via WhatsApp <ArrowRight size={14} />
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
