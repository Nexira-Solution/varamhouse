'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ChevronDown } from 'lucide-react';
import { FloralDivider } from '@/components/MotionPrimitives';

const FAQS = [
  {
    q: 'How can I track my Varam House order?',
    a: 'Visit the Orders page from the account icon in the header and enter the 10-digit mobile number used during checkout to see your live status and courier tracking ID.',
  },
  {
    q: 'Do you ship across India?',
    a: 'Yes, we ship carefully packaged orders across serviceable locations in India. Shipping charges (and complimentary shipping eligibility) are calculated automatically at checkout based on your state and order value.',
  },
  {
    q: 'What payment methods are accepted?',
    a: 'We accept secure online payments via Razorpay including UPI, Credit Cards, Debit Cards, Netbanking, and major wallets.',
  },
  {
    q: 'How should I care for silk and embroidered pieces?',
    a: 'We recommend dry cleaning for heavy zari and silk ensembles, and gentle cold hand washing separately in shade for cotton and rayon kurtis.',
  },
  {
    q: 'Do you take bridal or bulk orders?',
    a: 'Absolutely. Use our Contact page or the Bulk Enquiry option inside Collections to message our stylists on WhatsApp with your quantity and preferred styles.',
  },
];

export default function FAQPage() {
  const [open, setOpen] = useState(0);

  return (
    <div className="bg-[#FFF8F1] min-h-screen py-16 sm:py-24">
      <div className="max-w-3xl mx-auto px-5 sm:px-8">
        <div className="text-center mb-12">
          <p className="vh-eyebrow">Client Care</p>
          <h1 className="font-display text-4xl sm:text-5xl text-[#211B1B] mt-2">
            Frequently Asked Questions
          </h1>
          <FloralDivider className="mt-4" />
        </div>

        <div className="bg-white border border-[#D9BBA8] rounded-[2px] divide-y divide-[#E8D6CB]">
          {FAQS.map((item, i) => (
            <div key={item.q}>
              <button
                type="button"
                onClick={() => setOpen(open === i ? -1 : i)}
                className="w-full px-6 py-5 flex items-center justify-between gap-4 text-left"
              >
                <span className="font-display text-xl sm:text-2xl text-[#211B1B]">{item.q}</span>
                <ChevronDown
                  size={16}
                  className={`text-[#A77B68] shrink-0 transition-transform duration-200 ${open === i ? 'rotate-180' : ''}`}
                />
              </button>
              {open === i && (
                <div className="px-6 pb-6 text-sm leading-relaxed text-[#79665D]">{item.a}</div>
              )}
            </div>
          ))}
        </div>

        <div className="text-center mt-12">
          <p className="text-sm text-[#79665D] mb-4">Still have a question for our stylists?</p>
          <Link href="/contact" className="vh-btn-primary">
            Contact Us
          </Link>
        </div>
      </div>
    </div>
  );
}
