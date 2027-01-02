'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ChevronDown, Mail, Phone, Instagram, MessageCircle } from 'lucide-react';

function FooterColumn({ title, children }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-[#EFC0AB]/15 sm:border-none">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between py-4 sm:py-0 sm:mb-5 sm:cursor-default text-left"
      >
        <span className="text-[11px] font-medium tracking-[0.22em] uppercase text-[#EFC0AB]">
          {title}
        </span>
        <ChevronDown
          size={14}
          className={`sm:hidden text-[#EFC0AB] transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>
      <div className={`${open ? 'block pb-5' : 'hidden'} sm:block`}>{children}</div>
    </div>
  );
}

export default function FooterLinks({
  quickLinks = [],
  categories = [],
  whatsapp,
  socials = [],
  phones = [],
  email,
}) {
  const cleanWa = String(whatsapp || '').replace(/\D/g, '');

  return (
    <>
      <div className="sm:col-span-2">
        <FooterColumn title="Quick Links">
          <ul className="space-y-2.5">
            {quickLinks.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  className="text-xs text-[#FFF8F1]/75 hover:text-[#EFC0AB] transition-colors tracking-wide"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </FooterColumn>
      </div>

      <div className="sm:col-span-3">
        <FooterColumn title="Collections">
          <ul className="space-y-2.5">
            {(categories.length > 0
              ? categories.slice(0, 6).map((c) => ({ label: c.name, href: `/products?category=${encodeURIComponent(c.slug)}` }))
              : [
                  { label: 'Sarees', href: '/products?category=sarees' },
                  { label: 'Dresses', href: '/products?category=dresses' },
                  { label: 'Kurtis', href: '/products?category=kurtis' },
                  { label: 'Ethnic Wear', href: '/products?category=ethnic-wear' },
                  { label: 'Fusion Wear', href: '/products?category=fusion-wear' },
                  { label: 'Accessories', href: '/products?category=accessories' },
                ]
            ).map((c) => (
              <li key={c.label}>
                <Link
                  href={c.href}
                  className="text-xs text-[#FFF8F1]/75 hover:text-[#EFC0AB] transition-colors tracking-wide"
                >
                  {c.label}
                </Link>
              </li>
            ))}
          </ul>
        </FooterColumn>
      </div>

      <div className="sm:col-span-3">
        <FooterColumn title="Connect With Us">
          <div className="space-y-3 text-xs text-[#FFF8F1]/75">
            {phones.map((p) => (
              <a
                key={p}
                href={`tel:${p}`}
                className="flex items-center gap-2.5 hover:text-[#EFC0AB] transition-colors"
              >
                <Phone size={13} strokeWidth={1.5} className="text-[#EFC0AB] shrink-0" />
                <span>+91 {String(p).replace(/\D/g, '').slice(-10)}</span>
              </a>
            ))}
            {email && (
              <a
                href={`mailto:${email}`}
                className="flex items-center gap-2.5 hover:text-[#EFC0AB] transition-colors break-all"
              >
                <Mail size={13} strokeWidth={1.5} className="text-[#EFC0AB] shrink-0" />
                <span>{email}</span>
              </a>
            )}
            <div className="flex items-center gap-3 pt-2">
              {socials.map((s) => (
                <a
                  key={s.key}
                  href={s.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={s.label}
                  className="w-9 h-9 rounded-full border border-[#EFC0AB]/30 flex items-center justify-center text-[#EFC0AB] hover:bg-[#EFC0AB] hover:text-[#211B1B] transition-colors"
                >
                  <Instagram size={15} strokeWidth={1.5} />
                </a>
              ))}
              {cleanWa && (
                <a
                  href={`https://wa.me/${cleanWa}`}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="WhatsApp Varam House"
                  className="w-9 h-9 rounded-full border border-[#EFC0AB]/30 flex items-center justify-center text-[#EFC0AB] hover:bg-[#EFC0AB] hover:text-[#211B1B] transition-colors"
                >
                  <MessageCircle size={15} strokeWidth={1.5} />
                </a>
              )}
            </div>
          </div>
        </FooterColumn>
      </div>
    </>
  );
}
