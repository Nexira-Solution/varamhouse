'use client';

import { MessageCircle } from 'lucide-react';

export default function WhatsAppButton({ phone = '919790908654' }) {
  const clean = String(phone || '919790908654').replace(/\D/g, '');
  if (!clean) return null;

  return (
    <a
      href={`https://wa.me/${clean}?text=${encodeURIComponent('Hi Varam House, I would love some help with a collection.')}`}
      target="_blank"
      rel="noreferrer"
      aria-label="Chat with Varam House on WhatsApp"
      className="fixed bottom-5 right-5 z-40 group flex items-center gap-2.5 bg-[#211B1B] hover:bg-[#A77B68] text-[#FFF8F1] border border-[#EFC0AB]/40 px-4 py-3 rounded-full shadow-luxe transition-all duration-300"
    >
      <MessageCircle size={18} strokeWidth={1.6} className="text-[#EFC0AB] group-hover:text-white transition-colors" />
      <span className="hidden sm:inline text-[10.5px] font-medium tracking-[0.18em] uppercase">
        Stylist Chat
      </span>
    </a>
  );
}
