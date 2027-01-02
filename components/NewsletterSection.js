'use client';

import { useState } from 'react';
import toast from 'react-hot-toast';
import { ArrowRight, Check } from 'lucide-react';

export default function NewsletterSection() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  function handleSubmit(e) {
    e.preventDefault();
    const trimmed = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      toast.error('Please enter a valid email address');
      return;
    }
    setSubscribed(true);
    setEmail('');
    toast.success('Welcome to the Varam House circle');
  }

  return (
    <section
      className="relative py-16 sm:py-20 overflow-hidden"
      style={{
        background: 'linear-gradient(135deg, #FBE9DF 0%, #F7D5C5 100%)',
        borderTop: '1px solid #D9BBA8',
      }}
    >
      <div className="max-w-[1160px] mx-auto px-5 sm:px-8 flex flex-col lg:flex-row items-center justify-between gap-8">
        <div className="text-center lg:text-left max-w-lg">
          <p className="vh-eyebrow text-[10.5px]">The Varam House Circle</p>
          <h2 className="font-display text-3xl sm:text-4xl text-[#211B1B] mt-2">
            Stay Connected
          </h2>
          <p className="text-sm text-[#79665D] mt-2 leading-relaxed">
            Receive early access to festive edits, private previews, styling notes, and exclusive offers.
          </p>
        </div>

        {subscribed ? (
          <div className="inline-flex items-center gap-2.5 px-6 py-3.5 bg-[#211B1B] text-[#FFF8F1] text-xs tracking-[0.18em] uppercase rounded-[2px]">
            <Check size={15} className="text-[#EFC0AB]" />
            You&rsquo;re on the list
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="w-full max-w-md flex flex-col sm:flex-row gap-3">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              aria-label="Email address"
              className="flex-1 bg-[#FFF8F1] border border-[#D9BBA8] focus:border-[#A77B68] px-4 py-3.5 text-sm text-[#261E1C] placeholder:text-[#79665D]/65 outline-none rounded-[2px] transition-colors"
            />
            <button type="submit" className="vh-btn-primary whitespace-nowrap">
              Subscribe <ArrowRight size={14} strokeWidth={1.6} />
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
