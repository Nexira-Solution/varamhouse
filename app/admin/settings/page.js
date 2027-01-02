'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import {
  Trash2,
  Plus,
  Image as ImageIcon,
  ListTree,
  Package,
  Ticket,
  ArrowRight,
  ExternalLink,
  Info,
} from 'lucide-react';
import { INDIAN_STATES } from '@/lib/indianStates';
import { getYouTubeId } from '@/lib/youtube';

const LIVE_DAYS = [
  ['yesterday', 'Yesterday (replay)'],
  ['today', 'Today (live)'],
  ['tomorrow', 'Tomorrow (upcoming)'],
];

export default function AdminSettingsPage() {
  const [form, setForm] = useState(null);
  const [stateToAdd, setStateToAdd] = useState('');
  const [summary, setSummary] = useState({ banners: [], categories: 0, products: 0, coupons: 0 });

  useEffect(() => {
    fetch('/api/admin/settings')
      .then((r) => r.json())
      .then((d) =>
        setForm({
          ...d.settings,
          taxEnabled: d.settings?.taxEnabled ?? false,
          taxCalculationType: d.settings?.taxCalculationType ?? 'percentage',
          taxPercentage: d.settings?.taxPercentage ?? 0,
          taxAmount: d.settings?.taxAmount ?? 0,
          stateShipping: d.settings?.stateShipping || [],
          liveStreams: {
            yesterday: { title: '', url: '', ...d.settings?.liveStreams?.yesterday },
            today: { title: '', url: '', ...d.settings?.liveStreams?.today },
            tomorrow: { title: '', url: '', ...d.settings?.liveStreams?.tomorrow },
          },
        })
      )
      .catch(() => toast.error('Could not load settings'));

    Promise.all([
      fetch('/api/banners?all=true').then((r) => (r.ok ? r.json() : {})).catch(() => ({})),
      fetch('/api/categories').then((r) => (r.ok ? r.json() : {})).catch(() => ({})),
      fetch('/api/admin/products').then((r) => (r.ok ? r.json() : {})).catch(() => ({})),
      fetch('/api/coupons?active=true').then((r) => (r.ok ? r.json() : {})).catch(() => ({})),
    ]).then(([b, c, p, cp]) => {
      setSummary({
        banners: b?.banners || [],
        categories: (c?.topLevel || c?.categories || []).length,
        products: (p?.products || []).filter((x) => x.isActive).length,
        coupons: (cp?.coupons || []).length,
      });
    });
  }, []);

  async function submit(e) {
    e.preventDefault();

    const badDay = LIVE_DAYS.find(([day]) => {
      const url = form.liveStreams[day].url.trim();
      return url && !getYouTubeId(url);
    });
    if (badDay) {
      toast.error(`${badDay[1]}: not a valid YouTube link`);
      return;
    }

    const res = await fetch('/api/admin/settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (res.ok) toast.success('Settings saved');
    else toast.error(data.error || 'Could not save settings');
  }

  function addStateRule() {
    if (!stateToAdd) return;
    if (form.stateShipping.some((r) => r.state === stateToAdd)) {
      toast.error(`${stateToAdd} already has a rule`);
      return;
    }
    setForm((f) => ({
      ...f,
      stateShipping: [
        ...f.stateShipping,
        { state: stateToAdd, enabled: true, pricePerKg: null, defaultShippingCharge: null, freeShippingAbove: null },
      ],
    }));
    setStateToAdd('');
  }

  function updateRule(idx, patch) {
    setForm((f) => ({
      ...f,
      stateShipping: f.stateShipping.map((r, i) => (i === idx ? { ...r, ...patch } : r)),
    }));
  }

  function removeRule(idx) {
    setForm((f) => ({ ...f, stateShipping: f.stateShipping.filter((_, i) => i !== idx) }));
  }

  function updateLive(day, patch) {
    setForm((f) => ({
      ...f,
      liveStreams: { ...f.liveStreams, [day]: { ...f.liveStreams[day], ...patch } },
    }));
  }

  const numOrNull = (v) => (v === '' ? null : Number(v));

  if (!form) return <p className="text-sm text-[#79665D]">Loading settings…</p>;

  const availableStates = INDIAN_STATES.filter((s) => !form.stateShipping.some((r) => r.state === s));
  const activeBanners = summary.banners.filter((b) => b.isActive);

  return (
    <div className="max-w-4xl w-full min-w-0 font-body space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="vh-eyebrow text-[11px]">Configuration</p>
          <h1 className="font-display text-3xl sm:text-4xl text-[#211B1B] mt-1">
            Store Settings &amp; Homepage Content
          </h1>
        </div>
        <Link href="/" target="_blank" className="vh-btn-outline py-2 px-4 text-xs w-fit">
          <ExternalLink size={13} /> Preview Storefront
        </Link>
      </div>

      {/* Homepage Content Hub (moved cleanly into Settings) */}
      <section className="space-y-4">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <Link href="/admin/banners" className="bg-white border border-[#E8D6CB] hover:border-[#A77B68] p-4 rounded-[4px] transition-colors group min-w-0">
            <div className="flex items-center justify-between mb-2">
              <ImageIcon size={17} className="text-[#A77B68]" />
              <ArrowRight size={13} className="text-[#79665D] group-hover:translate-x-0.5 transition-transform" />
            </div>
            <p className="font-display text-xl sm:text-2xl text-[#211B1B]">{activeBanners.length} Active</p>
            <p className="text-xs text-[#79665D] mt-0.5">Hero Banners</p>
          </Link>

          <Link href="/admin/categories" className="bg-white border border-[#E8D6CB] hover:border-[#A77B68] p-4 rounded-[4px] transition-colors group min-w-0">
            <div className="flex items-center justify-between mb-2">
              <ListTree size={17} className="text-[#A77B68]" />
              <ArrowRight size={13} className="text-[#79665D] group-hover:translate-x-0.5 transition-transform" />
            </div>
            <p className="font-display text-xl sm:text-2xl text-[#211B1B]">{summary.categories}</p>
            <p className="text-xs text-[#79665D] mt-0.5">Categories Strip</p>
          </Link>

          <Link href="/admin/products" className="bg-white border border-[#E8D6CB] hover:border-[#A77B68] p-4 rounded-[4px] transition-colors group min-w-0">
            <div className="flex items-center justify-between mb-2">
              <Package size={17} className="text-[#A77B68]" />
              <ArrowRight size={13} className="text-[#79665D] group-hover:translate-x-0.5 transition-transform" />
            </div>
            <p className="font-display text-xl sm:text-2xl text-[#211B1B]">{summary.products}</p>
            <p className="text-xs text-[#79665D] mt-0.5">Active Products</p>
          </Link>

          <Link href="/admin/coupons" className="bg-white border border-[#E8D6CB] hover:border-[#A77B68] p-4 rounded-[4px] transition-colors group min-w-0">
            <div className="flex items-center justify-between mb-2">
              <Ticket size={17} className="text-[#A77B68]" />
              <ArrowRight size={13} className="text-[#79665D] group-hover:translate-x-0.5 transition-transform" />
            </div>
            <p className="font-display text-xl sm:text-2xl text-[#211B1B]">{summary.coupons}</p>
            <p className="text-xs text-[#79665D] mt-0.5">Promo Bar Codes</p>
          </Link>
        </div>

        {/* Hero Banner Preview */}
        {activeBanners[0]?.image && (
          <div className="bg-white border border-[#E8D6CB] rounded-[4px] overflow-hidden">
            <div className="px-4 py-3 border-b border-[#E8D6CB] flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-medium text-[#211B1B]">
                Live Homepage Hero Banner: <span className="text-[#79665D] font-normal">{activeBanners[0].title || 'Untitled'}</span>
              </p>
              <Link href="/admin/banners" className="text-xs font-medium text-[#A77B68] hover:underline">
                Manage Banners →
              </Link>
            </div>
            <div className="relative aspect-video max-h-[220px] w-full bg-[#211B1B]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={activeBanners[0].image}
                alt={activeBanners[0].title || 'Hero banner'}
                className="w-full h-full object-contain"
              />
            </div>
          </div>
        )}
      </section>

      {/* Main Settings Form */}
      <form onSubmit={submit} className="bg-white border border-[#E8D6CB] rounded-[4px] p-4 sm:p-6 space-y-5 overflow-hidden">
        {/* Tax Settings */}
        <div className="space-y-3">
          <div>
            <h2 className="font-semibold text-sm text-[#211B1B]">Tax Settings</h2>
            <p className="text-xs text-[#79665D] mt-0.5">
              Product selling prices already include any configured tax.
            </p>
          </div>
          <label className="flex items-center gap-2 text-sm font-medium">
            <input
              type="checkbox"
              checked={form.taxEnabled}
              onChange={(e) => setForm({ ...form, taxEnabled: e.target.checked })}
            />
            Enable Tax
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-[#79665D]" htmlFor="taxCalculationType">
                Tax Calculation Type
              </label>
              <select
                id="taxCalculationType"
                className="vh-input mt-1"
                value={form.taxCalculationType}
                onChange={(e) => setForm({ ...form, taxCalculationType: e.target.value })}
              >
                <option value="percentage">Percentage (%)</option>
                <option value="fixed">Fixed Amount (₹)</option>
              </select>
            </div>
            {form.taxCalculationType === 'percentage' ? (
              <div>
                <label className="text-xs font-medium text-[#79665D]" htmlFor="taxPercentage">
                  Tax Percentage (%)
                </label>
                <input
                  id="taxPercentage"
                  type="number"
                  min="0"
                  max="100"
                  step="0.01"
                  className="vh-input mt-1"
                  value={form.taxPercentage}
                  onChange={(e) => setForm({ ...form, taxPercentage: e.target.value === '' ? '' : Number(e.target.value) })}
                />
              </div>
            ) : (
              <div>
                <label className="text-xs font-medium text-[#79665D]" htmlFor="taxAmount">
                  Tax Amount (₹)
                </label>
                <input
                  id="taxAmount"
                  type="number"
                  min="0"
                  step="0.01"
                  className="vh-input mt-1"
                  value={form.taxAmount}
                  onChange={(e) => setForm({ ...form, taxAmount: e.target.value === '' ? '' : Number(e.target.value) })}
                />
              </div>
            )}
          </div>
        </div>

        {/* Footer & Store Identity Settings */}
        <div className="pt-5 border-t border-[#E8D6CB] space-y-3">
          <div>
            <h2 className="font-semibold text-sm text-[#211B1B]">Footer &amp; Store Identity Settings</h2>
            <p className="text-xs text-[#79665D] mt-0.5">
              These values power your website Footer (brand name, address, phone/WhatsApp, Instagram, and copyright) and browser branding. The &ldquo;Crafted &amp; Designed by Nexira Solution&rdquo; credit remains static.
            </p>
          </div>
          <div>
            <label className="text-xs font-medium text-[#79665D]">Footer Brand / Store Name</label>
            <input className="vh-input mt-1" placeholder="Varam House" value={form.storeName || ''} onChange={(e) => setForm({ ...form, storeName: e.target.value })} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-[#79665D]">Logo Path / URL</label>
              <input className="vh-input mt-1" placeholder="/logo.png" value={form.logo || ''} onChange={(e) => setForm({ ...form, logo: e.target.value })} />
            </div>
            <div>
              <label className="text-xs font-medium text-[#79665D]">Favicon Path / URL</label>
              <input className="vh-input mt-1" placeholder="/logo.png" value={form.favicon || ''} onChange={(e) => setForm({ ...form, favicon: e.target.value })} />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-[#79665D]">Footer Phone / WhatsApp Number (with country code)</label>
              <input className="vh-input mt-1" placeholder="919790908654" value={form.whatsapp || ''} onChange={(e) => setForm({ ...form, whatsapp: e.target.value })} />
            </div>
            <div>
              <label className="text-xs font-medium text-[#79665D]">Footer Instagram URL</label>
              <input className="vh-input mt-1" placeholder="https://instagram.com/..." value={form.instagram || ''} onChange={(e) => setForm({ ...form, instagram: e.target.value })} />
            </div>
          </div>
          <div>
            <label className="text-xs font-medium text-[#79665D]">Footer Address</label>
            <textarea rows={2} className="vh-input mt-1 resize-y" placeholder="No.32, 7th Main Road, ..." value={form.address || ''} onChange={(e) => setForm({ ...form, address: e.target.value })} />
          </div>
          <p className="text-[11px] text-[#79665D]">
            Footer <strong>Collections</strong> links pull automatically from your active items in{' '}
            <Link href="/admin/categories" className="text-[#A77B68] hover:underline font-medium">Categories</Link>.
          </p>
        </div>

        {/* YouTube live */}
        <div className="pt-5 border-t border-[#E8D6CB] space-y-3">
          <div>
            <h2 className="font-semibold text-sm text-[#211B1B]">YouTube Live</h2>
            <p className="text-xs text-[#79665D] mt-0.5">
              Paste the YouTube live / video link for each day. Leave blank to hide that day on the website.
            </p>
          </div>
          {LIVE_DAYS.map(([day, label]) => {
            const url = form.liveStreams[day].url;
            const invalid = url.trim() && !getYouTubeId(url);
            return (
              <div key={day} className="border border-[#E8D6CB] rounded-[4px] p-3.5 space-y-2">
                <label className="text-sm font-medium text-[#211B1B]">{label}</label>
                <input
                  className="vh-input"
                  placeholder="Title (optional), e.g. Saree Collection Live – 8 PM"
                  value={form.liveStreams[day].title}
                  onChange={(e) => updateLive(day, { title: e.target.value })}
                />
                <input
                  className={`vh-input ${invalid ? 'border-red-400' : ''}`}
                  placeholder="https://www.youtube.com/live/XXXXXXXXXXX"
                  value={url}
                  onChange={(e) => updateLive(day, { url: e.target.value })}
                />
                {invalid && <p className="text-xs text-red-500">Not a valid YouTube link.</p>}
              </div>
            );
          })}
        </div>

        {/* Global shipping */}
        <div className="pt-5 border-t border-[#E8D6CB] space-y-3">
          <div>
            <h2 className="font-semibold text-sm text-[#211B1B]">Default Shipping (all states)</h2>
            <p className="text-xs text-[#79665D] mt-0.5">
              Applies to every state that doesn&apos;t have its own rule below. Total weight = pieces in cart × weight per piece.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-[#79665D]">Weight per Piece (grams)</label>
              <input
                type="number"
                className="vh-input mt-1"
                value={form.weightPerPiece ?? 0}
                onChange={(e) => setForm({ ...form, weightPerPiece: Number(e.target.value) })}
              />
            </div>
            <div>
              <label className="text-xs font-medium text-[#79665D]">Price per Kg (₹)</label>
              <input
                type="number"
                className="vh-input mt-1"
                value={form.pricePerKg ?? 0}
                onChange={(e) => setForm({ ...form, pricePerKg: Number(e.target.value) })}
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-[#79665D]">Default Shipping Charge (₹)</label>
              <input
                type="number"
                className="vh-input mt-1"
                value={form.defaultShippingCharge ?? 0}
                onChange={(e) => setForm({ ...form, defaultShippingCharge: Number(e.target.value) })}
              />
            </div>
            <div>
              <label className="text-xs font-medium text-[#79665D]">Free Shipping Above (₹)</label>
              <input
                type="number"
                className="vh-input mt-1"
                value={form.freeShippingAbove ?? 0}
                onChange={(e) => setForm({ ...form, freeShippingAbove: Number(e.target.value) })}
              />
              <p className="text-[11px] text-[#79665D] mt-1">0 disables free shipping.</p>
            </div>
          </div>
        </div>

        {/* State-wise shipping (fully responsive on mobile!) */}
        <div className="pt-5 border-t border-[#E8D6CB] space-y-3">
          <div>
            <h2 className="font-semibold text-sm text-[#211B1B]">State-wise Shipping</h2>
            <p className="text-xs text-[#79665D] mt-0.5">
              Add a state to override defaults. Untick &quot;Deliver&quot; to pause orders to that state.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <select
              className="vh-input flex-1 min-w-0"
              value={stateToAdd}
              onChange={(e) => setStateToAdd(e.target.value)}
            >
              <option value="">Select a state…</option>
              {availableStates.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={addStateRule}
              disabled={!stateToAdd}
              className="vh-btn-primary w-full sm:w-auto shrink-0 whitespace-nowrap py-3 px-5 text-xs"
            >
              <Plus size={14} /> Add State
            </button>
          </div>

          {form.stateShipping.length === 0 ? (
            <p className="text-xs text-[#79665D]">No state rules yet. All states use the default shipping.</p>
          ) : (
            <div className="w-full overflow-x-auto -mx-1 px-1" style={{ WebkitOverflowScrolling: 'touch' }}>
              <table className="w-full min-w-[540px] text-sm">
                <thead>
                  <tr className="text-left text-xs text-[#79665D] border-b border-[#E8D6CB]">
                    <th className="py-2 pr-2 font-medium">State</th>
                    <th className="py-2 px-2 font-medium">Deliver</th>
                    <th className="py-2 px-2 font-medium">₹ / kg</th>
                    <th className="py-2 px-2 font-medium">Flat ₹</th>
                    <th className="py-2 px-2 font-medium">Free above ₹</th>
                    <th className="py-2 pl-2" />
                  </tr>
                </thead>
                <tbody>
                  {form.stateShipping.map((r, idx) => (
                    <tr key={r.state} className="border-b border-[#E8D6CB]/70" style={{ opacity: r.enabled === false ? 0.6 : 1 }}>
                      <td className="py-2 pr-2 whitespace-nowrap">{r.state}</td>
                      <td className="py-2 px-2">
                        <input
                          type="checkbox"
                          checked={r.enabled !== false}
                          onChange={(e) => updateRule(idx, { enabled: e.target.checked })}
                        />
                      </td>
                      {['pricePerKg', 'defaultShippingCharge', 'freeShippingAbove'].map((field) => (
                        <td key={field} className="py-2 px-2">
                          <input
                            type="number"
                            min="0"
                            placeholder="default"
                            disabled={r.enabled === false}
                            className="w-24 border border-[#D9BBA8] rounded-[2px] px-2 py-1 text-sm disabled:bg-neutral-50"
                            value={r[field] ?? ''}
                            onChange={(e) => updateRule(idx, { [field]: numOrNull(e.target.value) })}
                          />
                        </td>
                      ))}
                      <td className="py-2 pl-2">
                        <button type="button" onClick={() => removeRule(idx)} className="text-[#9C3F2D]" title="Remove rule">
                          <Trash2 size={15} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* SEO */}
        <div className="pt-5 border-t border-[#E8D6CB] space-y-3">
          <h2 className="font-semibold text-sm text-[#211B1B]">SEO Metadata</h2>
          <div>
            <label className="text-xs font-medium text-[#79665D]">SEO Title</label>
            <input className="vh-input mt-1" value={form.seoTitle || ''} onChange={(e) => setForm({ ...form, seoTitle: e.target.value })} />
          </div>
          <div>
            <label className="text-xs font-medium text-[#79665D]">SEO Description</label>
            <textarea rows={3} className="vh-input mt-1 resize-y" value={form.seoDescription || ''} onChange={(e) => setForm({ ...form, seoDescription: e.target.value })} />
          </div>
        </div>

        <button type="submit" className="vh-btn-primary w-full sm:w-auto">
          Save Settings
        </button>
      </form>

      {/* Schema scope note */}
      <div className="bg-[#FBE9DF]/60 border border-[#D9BBA8] p-4 rounded-[4px] flex items-start gap-2.5 text-xs text-[#79665D]">
        <Info size={16} className="text-[#A77B68] shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          Hero banners, categories, products, promos, live streams, footer contact details, shipping, tax, and SEO metadata are all managed from this panel.
        </p>
      </div>
    </div>
  );
}
