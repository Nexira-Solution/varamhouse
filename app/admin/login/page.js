'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import toast from 'react-hot-toast';
import BrandLogo from '@/components/BrandLogo';
import { FloralDivider } from '@/components/MotionPrimitives';

export default function AdminLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function submit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (res.ok) {
        router.push('/admin');
        router.refresh();
      } else {
        toast.error(data.error || 'Invalid credentials');
      }
    } catch {
      toast.error('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-12 bg-[#FFF8F1]">
      {/* Editorial Left Panel */}
      <div className="hidden lg:flex lg:col-span-6 relative bg-[#211B1B] items-center justify-center overflow-hidden">
        <Image
          src="/images/about-boutique.jpg"
          alt="Varam House boutique"
          fill
          priority
          sizes="50vw"
          className="object-cover opacity-35"
        />
        <div className="relative z-10 text-center px-12 max-w-md">
          <BrandLogo heightClass="h-20" width={260} height={104} priority tone="dark" />
          <FloralDivider tone="dark" className="my-7" />
          <p className="font-display italic text-2xl text-[#FFF8F1] leading-relaxed">
            Curating timeless Indian elegance, one collection at a time.
          </p>
        </div>
      </div>

      {/* Sign In Form */}
      <div className="lg:col-span-6 flex items-center justify-center px-6 py-16">
        <form onSubmit={submit} className="w-full max-w-[380px]">
          <div className="text-center mb-10">
            <div className="lg:hidden mb-5 flex justify-center">
              <BrandLogo heightClass="h-14" width={200} height={80} priority />
            </div>
            <p className="vh-eyebrow text-[10px]">Boutique Management</p>
            <h1 className="font-display text-4xl text-[#211B1B] mt-2">Welcome Back</h1>
            <p className="text-xs text-[#79665D] mt-2">Sign in to manage Varam House collections &amp; orders.</p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-[10.5px] uppercase tracking-[0.18em] text-[#79665D] mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                required
                placeholder="admin@varamhouse.in"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="vh-input py-3"
              />
            </div>
            <div>
              <label className="block text-[10.5px] uppercase tracking-[0.18em] text-[#79665D] mb-1.5">
                Password
              </label>
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="vh-input py-3"
              />
            </div>
          </div>

          <button disabled={loading} className="vh-btn-primary w-full mt-7 py-3.5">
            {loading ? 'Signing in…' : 'Sign In to Console'}
          </button>
        </form>
      </div>
    </div>
  );
}
