'use client';

import { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { Plus, Trash2, X, Upload, Loader2, Pencil, Image as ImageIcon } from 'lucide-react';

const emptyForm = {
  title: '',
  subtitle: '',
  image: '',
  mobileImage: '',
  link: '/products',
  buttonText: 'Explore Collections',
  sortOrder: 0,
  isActive: true,
};

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'];
const MAX_BYTES = 8 * 1024 * 1024;

export default function AdminBannersPage() {
  const [banners, setBanners] = useState([]);
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [combos, setCombos] = useState([]);
  const [customLinkMode, setCustomLinkMode] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [showForm, setShowForm] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState('');
  const [editingId, setEditingId] = useState(null);
  const fileRef = useRef();

  async function load() {
    try {
      const [bRes, cRes, pRes, cbRes] = await Promise.all([
        fetch('/api/banners?all=true'),
        fetch('/api/categories'),
        fetch('/api/products?limit=200'),
        fetch('/api/combos?all=true'),
      ]);
      const bData = await bRes.json();
      setBanners(bData.banners || []);
      if (cRes.ok) setCategories((await cRes.json()).categories || []);
      if (pRes.ok) setProducts((await pRes.json()).products || []);
      if (cbRes.ok) setCombos((await cbRes.json()).combos || []);
    } catch {
      toast.error('Failed to load banners');
    }
  }
  useEffect(() => {
    load();
  }, []);

  async function handleFileChange(e) {
    const input = e.target;
    const file = input.files?.[0];
    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      toast.error('Use a JPG, PNG, WebP or AVIF image');
      input.value = '';
      return;
    }
    if (file.size > MAX_BYTES) {
      toast.error('Image must be under 8 MB');
      input.value = '';
      return;
    }

    const localUrl = URL.createObjectURL(file);
    setPreview(localUrl);
    setUploading(true);

    try {
      const signRes = await fetch('/api/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contentType: file.type, size: file.size, folder: 'banners' }),
      });
      const signData = await signRes.json();
      if (!signRes.ok) throw new Error(signData.error || 'Could not start upload');

      const putRes = await fetch(signData.uploadUrl, {
        method: 'PUT',
        headers: signData.headers,
        body: file,
      });
      if (!putRes.ok) throw new Error('Upload to storage failed');

      setForm((f) => ({ ...f, image: signData.url, mobileImage: '' }));
      setPreview(signData.url);
      toast.success('Image uploaded');
    } catch (err) {
      toast.error(err.message || 'Upload failed');
      setPreview('');
      setForm((f) => ({ ...f, image: '' }));
    } finally {
      setUploading(false);
      URL.revokeObjectURL(localUrl);
      input.value = '';
    }
  }

  function openCreate() {
    setEditingId(null);
    setCustomLinkMode(false);
    setForm(emptyForm);
    setPreview('');
    setShowForm(true);
  }

  function openEdit(b) {
    const cleanLink = (b.link || '').split('#vh-promo-')[0] || '/products';
    const knownStatic = new Set(['/products', '/about', '/discounts', '/combo', '/gallery', '/contact', '/orders', '/']);
    const isKnown =
      !cleanLink ||
      knownStatic.has(cleanLink) ||
      cleanLink.startsWith('/category/') ||
      cleanLink.startsWith('/product/') ||
      cleanLink.startsWith('/combo/');

    setEditingId(b._id);
    setCustomLinkMode(!isKnown);
    setForm({
      title: b.title || '',
      subtitle: b.subtitle || '',
      image: b.image || '',
      mobileImage: '',
      link: cleanLink,
      buttonText: b.buttonText || 'Explore Collections',
      sortOrder: b.sortOrder ?? 0,
      isActive: b.isActive ?? true,
    });
    setPreview(b.image || '');
    setShowForm(true);
  }

  async function submit(e) {
    e.preventDefault();
    if (uploading) return;
    if (!form.image) {
      toast.error('Please upload a banner image');
      return;
    }

    const payload = {
      title: form.title,
      subtitle: form.subtitle,
      image: form.image,
      mobileImage: '',
      link: form.link || '/products',
      buttonText: form.buttonText || 'Explore Collections',
      sortOrder: Number(form.sortOrder) || 0,
      isActive: form.isActive,
    };

    const isEditing = Boolean(editingId);
    try {
      const res = await fetch(isEditing ? `/api/banners/${editingId}` : '/api/banners', {
        method: isEditing ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        toast.success(isEditing ? 'Banner updated' : 'Banner added');
        closeForm();
        load();
      } else {
        toast.error(isEditing ? 'Failed to update banner' : 'Failed to add banner');
      }
    } catch {
      toast.error('Network error. Please try again.');
    }
  }

  function closeForm() {
    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm);
    setPreview('');
    setCustomLinkMode(false);
  }

  async function toggleActive(b) {
    try {
      await fetch(`/api/banners/${b._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: !b.isActive }),
      });
      load();
    } catch {
      toast.error('Failed to update banner');
    }
  }

  async function remove(id) {
    if (!confirm('Delete this banner?')) return;
    try {
      await fetch(`/api/banners/${id}`, { method: 'DELETE' });
      load();
    } catch {
      toast.error('Failed to delete banner');
    }
  }

  return (
    <div className="font-body space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl text-[#211B1B]">Homepage Banners</h1>
          <p className="text-xs text-[#79665D] mt-0.5">
            Manage slides for your homepage 16:9 hero carousel.
          </p>
        </div>
        <button type="button" onClick={openCreate} className="vh-btn-primary py-2.5 px-4 text-xs w-fit">
          <Plus size={15} /> Add Banner
        </button>
      </div>

      {showForm && (
        <form onSubmit={submit} className="bg-white border border-[#D9BBA8] rounded-[4px] p-5 space-y-4">
          <div className="flex justify-between items-center border-b border-[#E8D6CB] pb-3">
            <h2 className="font-display text-2xl text-[#211B1B]">
              {editingId ? 'Edit Banner' : 'New Hero Banner'}
            </h2>
            <button type="button" onClick={closeForm} className="p-1 text-[#79665D] hover:text-[#211B1B]">
              <X size={18} />
            </button>
          </div>

          <div>
            <p className="text-xs font-medium text-[#79665D] mb-1.5">Banner Image * (16:9 ratio recommended)</p>
            <div
              onClick={() => !uploading && fileRef.current?.click()}
              className="w-full h-40 border-2 border-dashed border-[#D9BBA8] rounded-[4px] flex flex-col items-center justify-center cursor-pointer hover:border-[#A77B68] transition-colors overflow-hidden relative bg-[#211B1B]/5"
            >
              {preview ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={preview} alt="banner preview" className="w-full h-full object-contain bg-[#211B1B]" />
              ) : (
                <div className="flex flex-col items-center gap-1.5 text-[#79665D] text-sm">
                  <Upload size={22} />
                  <span>Click to upload banner image</span>
                </div>
              )}
              {uploading && (
                <div className="absolute inset-0 bg-white/70 flex items-center justify-center">
                  <Loader2 size={24} className="animate-spin text-[#A77B68]" />
                </div>
              )}
            </div>
            <input
              ref={fileRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              className="hidden"
              onChange={handleFileChange}
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <input
              placeholder="Title"
              className="vh-input"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
            <input
              placeholder="Button text (e.g. Explore Collections)"
              className="vh-input"
              value={form.buttonText}
              onChange={(e) => setForm({ ...form, buttonText: e.target.value })}
            />
          </div>

          <input
            placeholder="Subtitle"
            className="vh-input"
            value={form.subtitle}
            onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
          />

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[#79665D]">Destination Link</label>
            <select
              className="vh-input"
              value={customLinkMode ? '__custom__' : form.link || ''}
              onChange={(e) => {
                const val = e.target.value;
                if (val === '__custom__') {
                  setCustomLinkMode(true);
                } else {
                  setCustomLinkMode(false);
                  setForm({ ...form, link: val });
                }
              }}
            >
              <option value="">Select destination…</option>
              <optgroup label="Storefront Pages">
                <option value="/products">All Collections (/products)</option>
                <option value="/discounts">Seasonal Discounts &amp; Offers (/discounts)</option>
                <option value="/combo">Combo Offers (/combo)</option>
                <option value="/about">About &amp; Our Story (/about)</option>
                <option value="/gallery">Gallery (/gallery)</option>
                <option value="/contact">Contact Us (/contact)</option>
              </optgroup>
              {categories.length > 0 && (
                <optgroup label="Categories">
                  {categories.map((c) => (
                    <option key={c._id} value={`/category/${c.slug}`}>
                      Category: {c.name}
                    </option>
                  ))}
                </optgroup>
              )}
              {products.length > 0 && (
                <optgroup label="Products">
                  {products.map((p) => (
                    <option key={p._id} value={`/product/${p.slug}`}>
                      Product: {p.name}
                    </option>
                  ))}
                </optgroup>
              )}
              {combos.length > 0 && (
                <optgroup label="Combos">
                  {combos.map((cb) => (
                    <option key={cb._id} value={`/combo/${cb.slug}`}>
                      Combo: {cb.name}
                    </option>
                  ))}
                </optgroup>
              )}
              <option value="__custom__">Custom URL…</option>
            </select>

            {customLinkMode && (
              <input
                placeholder="Enter custom URL (e.g. https://... or /path)"
                className="vh-input"
                value={form.link}
                onChange={(e) => setForm({ ...form, link: e.target.value })}
              />
            )}
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <div className="w-32">
              <label className="block text-xs font-medium text-[#79665D] mb-1">Sort Order</label>
              <input
                type="number"
                className="vh-input"
                value={form.sortOrder}
                onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) })}
              />
            </div>
            <label className="text-sm flex items-center gap-2 mt-4">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
              />
              Active
            </label>
          </div>

          <button type="submit" className="vh-btn-primary" disabled={uploading}>
            {uploading ? 'Uploading…' : editingId ? 'Save Changes' : 'Create Banner'}
          </button>
        </form>
      )}

      {banners.length === 0 ? (
        <div className="bg-white border border-[#E8D6CB] rounded-[4px] p-12 text-center">
          <ImageIcon size={30} strokeWidth={1.3} className="mx-auto text-[#A77B68] mb-3" />
          <p className="font-display text-2xl text-[#211B1B]">No banners added yet</p>
          <p className="text-sm text-[#79665D] mt-1.5 max-w-sm mx-auto">
            Click &ldquo;Add Banner&rdquo; to display a slide in your homepage hero carousel.
          </p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {banners.map((b) => {
            const cleanLink = (b.link || '').split('#vh-promo-')[0] || '/products';
            return (
              <div key={b._id} className="bg-white border border-[#E8D6CB] rounded-[4px] overflow-hidden">
                <div className="relative h-36 bg-[#211B1B]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={b.image} alt={b.title || 'Banner'} className="w-full h-full object-contain" />
                </div>
                <div className="p-3.5 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-medium text-sm text-[#211B1B] truncate">{b.title || '(no title)'}</p>
                    <p className="text-[11px] text-[#79665D] truncate mt-0.5">
                      Opens: <code className="text-[#261E1C]">{cleanLink}</code> · Order: {b.sortOrder}
                    </p>
                  </div>
                  <div className="flex items-center gap-2.5 shrink-0">
                    <label className="text-xs flex items-center gap-1 text-[#79665D]">
                      <input type="checkbox" checked={b.isActive} onChange={() => toggleActive(b)} /> Active
                    </label>
                    <button onClick={() => openEdit(b)} className="text-[#79665D] hover:text-[#211B1B]" aria-label="Edit">
                      <Pencil size={15} />
                    </button>
                    <button onClick={() => remove(b._id)} className="text-[#9C3F2D]" aria-label="Delete">
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
