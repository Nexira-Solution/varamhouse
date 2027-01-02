'use client';

import { useEffect, useMemo, useState, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import {
  Star,
  ShoppingBag,
  Zap,
  Heart,
  Share2,
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  Truck,
  ShieldCheck,
  RefreshCw,
} from 'lucide-react';
import { formatINR } from '@/lib/utils';
import { getSizeStock, getCombinedStock } from '@/lib/stock';
import { applyDiscount, isDiscountLive } from '@/lib/discount';
import { NO_SIZE, isNoSizeProduct } from '@/lib/noSize';
import { useCart } from '@/components/CartContext';
import { useWishlist } from '@/components/WhishlistContext';
import ColorSizeSelector from '@/components/ColorSizeSelector';
import CustomOptionsSelector from '@/components/CustomOptionsSelector';
import ProductCard from '@/components/ProductCard';
import { FloralDivider } from '@/components/MotionPrimitives';
import toast from 'react-hot-toast';

const SizeChartModal = dynamic(() => import('@/components/SizeChartModal'), { ssr: false });
const Lightbox = dynamic(() => import('@/components/Lightbox'), { ssr: false });
const ImageZoomModal = dynamic(() => import('@/components/ImageZoomModal'), { ssr: false });

const INFO_TABS = [
  { key: 'description', label: 'Description' },
  { key: 'care', label: 'Fabric & Care' },
  { key: 'delivery', label: 'Delivery & Returns' },
];

export default function ProductClient({ data }) {
  const router = useRouter();
  const { addItem } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const { product, reviews, related } = data;

  const noSize = product.category?.hasSizes === false || isNoSizeProduct(product);

  const [activeVariant, setActiveVariant] = useState(product.variants?.[0] ?? null);
  const [activeImage, setActiveImage] = useState(0);
  const [activeSize, setActiveSize] = useState(noSize ? NO_SIZE : '');
  const [activeSleeve, setActiveSleeve] = useState('');
  const [activeZip, setActiveZip] = useState('');
  const [customPicks, setCustomPicks] = useState({});
  const [activePantId, setActivePantId] = useState('');
  const [activeShawlId, setActiveShawlId] = useState('');
  const [qty, setQty] = useState(1);
  const [activeTab, setActiveTab] = useState('description');
  const [mounted, setMounted] = useState(false);
  const [now, setNow] = useState(null);
  const [lightboxImg, setLightboxImg] = useState(null);
  const [sizeChartOpen, setSizeChartOpen] = useState(false);
  const [zoomOpen, setZoomOpen] = useState(false);

  const wished = isWishlisted(product._id);

  useEffect(() => {
    setMounted(true);
    const tick = () => setNow(new Date());
    tick();
    const d = product.discount;
    if (!d?.isActive) return undefined;
    const current = Date.now();
    const timers = [];
    for (const boundary of [d.startsAt, d.endsAt]) {
      if (!boundary) continue;
      const ms = new Date(boundary).getTime() - current;
      if (ms > 0 && ms < 2147483647) timers.push(setTimeout(tick, ms + 50));
    }
    return () => timers.forEach(clearTimeout);
  }, [product.discount]);

  const useDiscount = now ? isDiscountLive(product, now) : isDiscountLive(product);
  const priceSource = useDiscount ? 'discount' : 'regular';

  const images = activeVariant?.images || [];
  const variantPrice = activeVariant?.price || 0;
  const sizeEffectivePrice = (s) => (Number(s?.price) > 0 ? Number(s.price) : variantPrice);
  const selectedSizeObj = activeVariant?.sizes?.find((s) => s.size === activeSize);
  const sizePrices = (activeVariant?.sizes || []).map(sizeEffectivePrice);
  const pricesVary = sizePrices.some((p) => p !== sizePrices[0]);
  const showFrom = !selectedSizeObj && pricesVary;
  const regularBasePrice = selectedSizeObj
    ? sizeEffectivePrice(selectedSizeObj)
    : pricesVary
      ? Math.min(...sizePrices)
      : variantPrice;
  const currentBasePrice = useDiscount ? applyDiscount(regularBasePrice, product.discount) : regularBasePrice;
  const compareBase = useDiscount
    ? regularBasePrice > currentBasePrice
      ? regularBasePrice
      : 0
    : activeVariant?.compareAtPrice > currentBasePrice
      ? activeVariant.compareAtPrice
      : 0;
  const discount = compareBase ? Math.round(((compareBase - currentBasePrice) / compareBase) * 100) : 0;

  const sizeChartImages = noSize
    ? []
    : product.sizeChart?.length
      ? product.sizeChart
      : product.category?.sizeChart || [];

  const selectedSizeStock = getSizeStock(activeVariant, activeSize);
  const sizeOutOfStock = !!activeSize && selectedSizeStock <= 0;

  const selectedPant = useMemo(
    () => product.pantOptions?.find((p) => p._id === activePantId) || null,
    [product.pantOptions, activePantId]
  );
  const selectedShawl = useMemo(
    () => product.shawlOptions?.find((s) => s._id === activeShawlId) || null,
    [product.shawlOptions, activeShawlId]
  );

  const optionGroups = useMemo(() => product.optionGroups || [], [product.optionGroups]);
  const customSelections = useMemo(
    () =>
      optionGroups
        .map((g) => {
          const c = g.choices?.find((c) => c.label === customPicks[g.name]);
          return c ? { group: g.name, choice: c.label, price: Number(c.price) || 0 } : null;
        })
        .filter(Boolean),
    [optionGroups, customPicks]
  );
  const customExtra = customSelections.reduce((sum, s) => sum + s.price, 0);

  const addonTotal = (selectedPant?.price || 0) + (selectedShawl?.price || 0) + customExtra;
  const unitPrice = currentBasePrice + addonTotal;
  const unitCompareAtPrice = compareBase ? compareBase + addonTotal : 0;

  const computeStock = useCallback(
    (variant, size, pantId, shawlId) =>
      getCombinedStock(variant, size, {
        pantOptions: product.pantOptions,
        pantOptionId: pantId,
        shawlOptions: product.shawlOptions,
        shawlOptionId: shawlId,
      }),
    [product.pantOptions, product.shawlOptions]
  );

  const stock = useMemo(
    () => computeStock(activeVariant, activeSize, activePantId, activeShawlId),
    [computeStock, activeVariant, activeSize, activePantId, activeShawlId]
  );
  const finiteStock = stock !== Infinity;
  const plusDisabled = !!activeSize && finiteStock && qty >= stock;
  const lowStockLeft = !!activeSize && finiteStock && stock > 0 && stock <= 5 ? stock : null;

  const prevImage = () => setActiveImage((i) => (i === 0 ? images.length - 1 : i - 1));
  const nextImage = () => setActiveImage((i) => (i === images.length - 1 ? 0 : i + 1));

  const touchStartX = useRef(null);
  const onTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };
  const onTouchEnd = (e) => {
    if (touchStartX.current == null || images.length < 2) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(dx) > 40) dx < 0 ? nextImage() : prevImage();
  };

  function handleShare() {
    const url = `${window.location.origin}${window.location.pathname}`;
    if (navigator.share) {
      navigator.share({ title: product.name, url }).catch(() => {});
    } else {
      navigator.clipboard.writeText(url);
      toast.success('Link copied to clipboard');
    }
  }

  function handleColorChange(v) {
    setActiveVariant(v);
    setActiveImage(0);
    setActiveSize(noSize ? NO_SIZE : '');
    setQty(1);
  }

  function handleSizeChange(size) {
    setActiveSize(size);
    const s = computeStock(activeVariant, size, activePantId, activeShawlId);
    setQty((q) => (s > 0 && s !== Infinity ? Math.min(q, s) : 1));
  }

  function handlePantChange(id) {
    setActivePantId(id);
    const s = computeStock(activeVariant, activeSize, id, activeShawlId);
    if (s !== Infinity) setQty((q) => Math.min(q, Math.max(s, 1)));
  }

  function handleShawlChange(id) {
    setActiveShawlId(id);
    const s = computeStock(activeVariant, activeSize, activePantId, id);
    if (s !== Infinity) setQty((q) => Math.min(q, Math.max(s, 1)));
  }

  function handleCustomPick(groupName, choiceLabel) {
    setCustomPicks((p) => ({ ...p, [groupName]: choiceLabel }));
  }

  function buildCartPayload() {
    return {
      productId: product._id,
      variantId: activeVariant._id,
      comboId: null,
      name: product.name,
      image: activeVariant.images?.[0],
      color: activeVariant.color,
      size: activeSize,
      sleeveType: activeSleeve,
      zipType: activeZip,
      customSelections,
      pantOption: selectedPant
        ? { id: selectedPant._id, name: selectedPant.name, price: selectedPant.price, image: selectedPant.image, sku: selectedPant.sku }
        : null,
      shawlOption: selectedShawl
        ? { id: selectedShawl._id, name: selectedShawl.name, price: selectedShawl.price, image: selectedShawl.image, sku: selectedShawl.sku }
        : null,
      price: unitPrice,
      priceSource,
      weight: product.weight || 0,
      qty,
      stock,
    };
  }

  function validateAndAdd({ openDrawer = true } = {}) {
    if (!noSize && !activeSize) {
      toast.error('Please select a size');
      return false;
    }
    if (product.sleeveOptions?.length && !activeSleeve) {
      toast.error('Please select a sleeve type');
      return false;
    }
    if (product.zipOptions?.length && !activeZip) {
      toast.error('Please select a zip type');
      return false;
    }
    for (const g of optionGroups) {
      if (g.required !== false && !customPicks[g.name]) {
        toast.error(`Please select ${g.name}`);
        return false;
      }
    }
    if (stock <= 0) {
      toast.error(noSize ? 'This piece is out of stock' : 'This combination is out of stock');
      return false;
    }
    if (qty > stock) {
      toast.error(`Only ${stock} left in stock`);
      setQty(stock);
      return false;
    }
    addItem(buildCartPayload(), { openDrawer });
    return true;
  }

  return (
    <div className="bg-[#FFF8F1] min-h-screen font-body">
      {/* Breadcrumb */}
      <div className="max-w-[1320px] mx-auto px-5 sm:px-8 pt-5 pb-2">
        <nav className="flex items-center gap-2 text-xs tracking-[0.12em] uppercase text-[#79665D]">
          <Link href="/" className="hover:text-[#211B1B] transition-colors">Home</Link>
          <span>/</span>
          <Link href="/products" className="hover:text-[#211B1B] transition-colors">Collections</Link>
          {product.category?.slug && (
            <>
              <span>/</span>
              <Link
                href={`/products?category=${encodeURIComponent(product.category.slug)}`}
                className="hover:text-[#211B1B] transition-colors"
              >
                {product.category.name}
              </Link>
            </>
          )}
        </nav>
      </div>

      <div className="max-w-[1320px] mx-auto px-5 sm:px-8 pt-4 pb-16 sm:pb-20">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* ── Gallery: Strict 3:4 aspect constrained cleanly inside 100vh ── */}
          <div className="lg:col-span-6 xl:col-span-7 flex flex-col-reverse sm:flex-row gap-4 lg:sticky lg:top-24">
            {images.length > 1 && (
              <div className="flex sm:flex-col gap-3 overflow-x-auto sm:overflow-y-auto no-scrollbar sm:w-[82px] sm:max-h-[calc(100vh-140px)] shrink-0">
                {images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveImage(i)}
                    aria-label={`View image ${i + 1}`}
                    className={`relative w-16 sm:w-full aspect-[3/4] shrink-0 overflow-hidden rounded-[4px] border transition-all ${
                      i === activeImage
                        ? 'border-[#211B1B] opacity-100'
                        : 'border-[#E8D6CB] opacity-55 hover:opacity-100'
                    }`}
                  >
                    <Image src={img} alt="" fill sizes="82px" quality={60} className="object-cover" />
                  </button>
                ))}
              </div>
            )}

            {/* Main 3:4 container fitting strictly inside viewport height */}
            <div className="flex-1 flex justify-center">
              <div
                className="relative w-full aspect-[3/4] max-h-[calc(100vh-140px)] max-w-[calc((100vh-140px)*0.75)] overflow-hidden rounded-[4px] border border-[#D9BBA8] bg-[#FBE9DF] touch-pan-y"
                onTouchStart={onTouchStart}
                onTouchEnd={onTouchEnd}
              >
                {images[activeImage] && (
                  <button
                    type="button"
                    onClick={() => setZoomOpen(true)}
                    aria-label="Zoom image"
                    className="absolute inset-0 cursor-zoom-in"
                  >
                    <Image
                      key={images[activeImage]}
                      src={images[activeImage]}
                      alt={product.name}
                      fill
                      sizes="(max-width: 1024px) 100vw, 55vw"
                      quality={90}
                      priority
                      className="object-cover transition-opacity duration-300"
                    />
                  </button>
                )}

                {discount > 0 && (
                  <span className="absolute top-4 left-4 z-10 px-3 py-1 bg-[#EFC0AB] text-[#211B1B] text-[11px] font-semibold tracking-[0.14em] uppercase rounded-[2px]">
                    {discount}% Off
                  </span>
                )}

                <div className="absolute top-4 right-4 z-10 flex flex-col gap-2">
                  <button
                    onClick={() => toggleWishlist(product._id)}
                    aria-label={wished ? 'Remove from wishlist' : 'Save to wishlist'}
                    className="w-10 h-10 rounded-full bg-[#FFF8F1]/92 border border-[#D9BBA8] flex items-center justify-center hover:bg-[#211B1B] hover:border-[#211B1B] transition-colors"
                  >
                    <Heart
                      size={16}
                      strokeWidth={1.6}
                      style={{ color: wished ? '#A77B68' : '#261E1C' }}
                      fill={wished ? '#EFC0AB' : 'none'}
                    />
                  </button>
                  <button
                    onClick={handleShare}
                    aria-label="Share product"
                    className="w-10 h-10 rounded-full bg-[#FFF8F1]/92 border border-[#D9BBA8] flex items-center justify-center hover:bg-[#211B1B] hover:text-[#FFF8F1] transition-colors"
                  >
                    <Share2 size={15} strokeWidth={1.6} />
                  </button>
                </div>

                {images[activeImage] && (
                  <button
                    type="button"
                    onClick={() => setZoomOpen(true)}
                    aria-label="Fullscreen gallery"
                    className="absolute bottom-4 right-4 z-10 w-10 h-10 rounded-full bg-[#FFF8F1]/92 border border-[#D9BBA8] flex items-center justify-center text-[#261E1C] hover:bg-[#211B1B] hover:text-[#FFF8F1] transition-colors"
                  >
                    <ZoomIn size={16} strokeWidth={1.6} />
                  </button>
                )}

                {images.length > 1 && (
                  <>
                    <button
                      onClick={prevImage}
                      aria-label="Previous image"
                      className="absolute left-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-[#FFF8F1]/90 border border-[#D9BBA8] flex items-center justify-center text-[#211B1B] hover:bg-[#211B1B] hover:text-[#FFF8F1] transition-colors"
                    >
                      <ChevronLeft size={17} />
                    </button>
                    <button
                      onClick={nextImage}
                      aria-label="Next image"
                      className="absolute right-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-[#FFF8F1]/90 border border-[#D9BBA8] flex items-center justify-center text-[#211B1B] hover:bg-[#211B1B] hover:text-[#FFF8F1] transition-colors"
                    >
                      <ChevronRight size={17} />
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* ── Product Info Column ── */}
          <div className="lg:col-span-6 xl:col-span-5">
            {product.category?.name && (
              <p className="vh-eyebrow">{product.category.name}</p>
            )}

            <h1 className="font-display text-3xl sm:text-5xl leading-[1.1] text-[#211B1B] mt-2">
              {product.name}
            </h1>

            <div className="flex flex-wrap items-center gap-3 mt-3 text-sm text-[#79665D]">
              <a href="#reviews" className="flex items-center gap-1.5 hover:text-[#211B1B] transition-colors">
                <Star size={14} strokeWidth={1.5} style={{ fill: '#EFC0AB', color: '#A77B68' }} />
                <span className="font-medium text-[#261E1C]">{product.rating?.toFixed?.(1) ?? product.rating ?? '5.0'}</span>
                <span>({reviews?.length || product.reviewCount || 0} reviews)</span>
              </a>
              {product.isReadyToShip && (
                <span className="px-2.5 py-0.5 bg-[#FBE9DF] border border-[#D9BBA8] text-[#A77B68] text-xs font-medium uppercase tracking-[0.12em] rounded-[2px]">
                  Ready to Ship
                </span>
              )}
            </div>

            <div className="flex items-baseline gap-3.5 mt-6 pb-6 border-b border-[#E8D6CB]">
              <span className="font-display text-4xl font-medium text-[#211B1B]">
                {showFrom && <span className="text-sm font-body text-[#79665D] mr-1.5">From</span>}
                {formatINR(unitPrice)}
              </span>
              {unitCompareAtPrice > unitPrice && (
                <span className="text-base line-through text-[#79665D]/70">
                  {formatINR(unitCompareAtPrice)}
                </span>
              )}
              {discount > 0 && (
                <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#A77B68]">
                  Save {discount}%
                </span>
              )}
            </div>
            {addonTotal > 0 && (
              <p className="text-xs text-[#79665D] mt-2">
                Includes {formatINR(addonTotal)} for selected customizations
              </p>
            )}

            <div className="mt-6 space-y-5">
              <ColorSizeSelector
                variants={product.variants}
                activeVariant={activeVariant}
                onColorChange={handleColorChange}
                activeSize={activeSize}
                onSizeChange={handleSizeChange}
                hideSizes={noSize}
                categoryType={product.category?.type}
                sizeChartImages={sizeChartImages}
                onViewSizeChart={() => setSizeChartOpen(true)}
                sleeveOptions={product.sleeveOptions}
                zipOptions={product.zipOptions}
                activeSleeve={activeSleeve}
                onSleeveChange={setActiveSleeve}
                activeZip={activeZip}
                onZipChange={setActiveZip}
                pantOptions={product.pantOptions}
                activePantId={activePantId}
                onPantChange={handlePantChange}
                shawlOptions={product.shawlOptions}
                activeShawlId={activeShawlId}
                onShawlChange={handleShawlChange}
                formatINR={formatINR}
              />

              <CustomOptionsSelector
                groups={optionGroups}
                picks={customPicks}
                onPick={handleCustomPick}
                formatINR={formatINR}
              />
            </div>

            {/* Quantity */}
            <div className="flex items-center gap-4 mt-7">
              <span className="text-xs font-medium uppercase tracking-[0.16em] text-[#79665D]">
                Quantity
              </span>
              <div className="inline-flex items-center border border-[#D9BBA8] bg-white rounded-[2px]">
                <button
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="px-3.5 py-2 text-[#261E1C] hover:bg-[#FBE9DF] transition-colors"
                  aria-label="Decrease quantity"
                >
                  −
                </button>
                <span className="px-4 py-2 text-sm font-medium text-[#211B1B] min-w-[36px] text-center">
                  {qty}
                </span>
                <button
                  onClick={() => setQty((q) => (stock > 0 && finiteStock ? Math.min(stock, q + 1) : q + 1))}
                  disabled={plusDisabled}
                  className="px-3.5 py-2 text-[#261E1C] hover:bg-[#FBE9DF] transition-colors disabled:opacity-30"
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>
              {lowStockLeft && (
                <span className="text-xs font-medium text-[#A77B68]">Only {lowStockLeft} left</span>
              )}
              {sizeOutOfStock && <span className="text-xs text-[#B0503A]">Out of stock</span>}
            </div>

            {/* Add to Cart + Buy Now directly below Quantity on all screens */}
            <div className="grid grid-cols-2 gap-3 mt-7">
              <button
                onClick={() => validateAndAdd({ openDrawer: true })}
                disabled={sizeOutOfStock}
                className="vh-btn-primary w-full py-3.5 sm:py-4 px-3 sm:px-4 text-xs sm:text-[13px]"
              >
                <ShoppingBag size={15} strokeWidth={1.6} />
                {sizeOutOfStock ? 'Out of Stock' : 'Add to Cart'}
              </button>
              <button
                onClick={() => {
                  if (validateAndAdd({ openDrawer: false })) router.push('/checkout');
                }}
                disabled={sizeOutOfStock}
                className="vh-btn-peach w-full py-3.5 sm:py-4 px-3 sm:px-4 text-xs sm:text-[13px]"
              >
                <Zap size={15} strokeWidth={1.6} />
                {sizeOutOfStock ? 'Sold Out' : 'Buy Now'}
              </button>
            </div>

            {/* Trust Strip */}
            <div className="grid grid-cols-3 gap-3 mt-7 pt-6 border-t border-[#E8D6CB] text-center">
              {[
                { icon: Truck, label: 'Pan-India Delivery' },
                { icon: ShieldCheck, label: 'Quality Checked' },
                { icon: RefreshCw, label: 'Secure Payments' },
              ].map(({ icon: Icon, label }) => (
                <div key={label} className="flex flex-col items-center gap-1.5">
                  <Icon size={17} strokeWidth={1.4} className="text-[#A77B68]" />
                  <span className="text-[11px] uppercase tracking-[0.12em] text-[#79665D] leading-tight">
                    {label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── Single-Row Tabs: Product Description | Fabric & Care | Delivery & Returns ── */}
        <section className="mt-16 sm:mt-20 pt-10 border-t border-[#E8D6CB]">
          <div className="flex flex-nowrap overflow-x-auto no-scrollbar border-b border-[#D9BBA8] gap-5 sm:gap-10" role="tablist">
            {INFO_TABS.map((tab) => {
              const active = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(tab.key)}
                  className={`pb-3.5 px-0.5 text-[11px] sm:text-sm font-medium uppercase tracking-[0.1em] sm:tracking-[0.14em] border-b-2 -mb-px transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'border-[#211B1B] text-[#211B1B]'
                      : 'border-transparent text-[#79665D] hover:text-[#211B1B]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="py-8 max-w-3xl text-[15px] leading-[1.85] text-[#79665D]">
            {activeTab === 'description' && (
              <p className="whitespace-pre-wrap break-words">
                {product.description || 'Curated by Varam House for timeless Indian elegance and comfort.'}
              </p>
            )}
            {activeTab === 'care' && (
              <p>
                {product.fabric ? `Crafted in ${product.fabric}. ` : ''}
                We recommend gentle dry cleaning or mild cold hand wash separately in shade to preserve embroidery, zari sheen, and natural drape. Store silk ensembles in breathable muslin bags.
              </p>
            )}
            {activeTab === 'delivery' && (
              <p>
                Every Varam House order is carefully inspected, pressed, and packaged before dispatch across India. Shipping charges are computed transparently at checkout. For delivery queries or assistance, contact us on WhatsApp at +91 9790908654.
              </p>
            )}
          </div>
        </section>

        {/* ── Related Products ("You May Also Love") ── */}
        {related?.length > 0 && (
          <section className="mt-12 sm:mt-16 pt-14 border-t border-[#E8D6CB]">
            <div className="text-center mb-12">
              <p className="vh-eyebrow">Curated Pairing</p>
              <h2 className="font-display text-3xl sm:text-4xl text-[#211B1B] mt-2">
                You May Also Love
              </h2>
              <FloralDivider className="mt-4" />
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-5 sm:gap-7">
              {related.map((p) => (
                <ProductCard key={p._id} product={p} />
              ))}
            </div>
          </section>
        )}

        {/* ── Customer Reviews & Feedback (placed BELOW Related Products, pulled from backend) ── */}
        <section id="reviews" className="mt-16 sm:mt-24 pt-14 border-t border-[#E8D6CB] scroll-mt-24">
          <div className="mb-10">
            <p className="vh-eyebrow">Client Impressions</p>
            <h2 className="font-display text-3xl sm:text-4xl text-[#211B1B] mt-2">
              Customer Reviews &amp; Feedback
            </h2>
          </div>

          {reviews?.length > 0 ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {reviews.map((r) => (
                <div key={r._id} className="bg-white border border-[#E8D6CB] p-6 rounded-[4px]">
                  <div className="flex items-center gap-1 mb-3">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        size={13}
                        style={{
                          color: i < r.rating ? '#A77B68' : '#D9BBA8',
                          fill: i < r.rating ? '#EFC0AB' : 'none',
                        }}
                      />
                    ))}
                    {r.isVerifiedPurchase && (
                      <span className="ml-2 text-xs uppercase tracking-[0.12em] text-[#79665D]">
                        Verified
                      </span>
                    )}
                  </div>
                  <p className="font-display italic text-lg leading-relaxed text-[#261E1C]">
                    &ldquo;{r.comment}&rdquo;
                  </p>
                  {r.images?.length > 0 && (
                    <div className="flex gap-2 mt-4 flex-wrap">
                      {r.images.map((img, i) => (
                        <button
                          key={i}
                          onClick={() => setLightboxImg(img)}
                          className="relative w-14 h-14 overflow-hidden rounded-[2px] border border-[#E8D6CB]"
                        >
                          <Image src={img} alt="" fill className="object-cover" sizes="56px" />
                        </button>
                      ))}
                    </div>
                  )}
                  <p className="text-xs font-medium text-[#79665D] mt-4 pt-3 border-t border-[#E8D6CB]">
                    {r.customerName}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white border border-[#E8D6CB] rounded-[4px] p-10 text-center">
              <p className="font-display text-2xl text-[#261E1C]">Be the first to share your impression</p>
              <p className="text-sm text-[#79665D] mt-2 max-w-md mx-auto">
                Verified customers who have received this piece can submit a photo review and rating from the Track Order page.
              </p>
            </div>
          )}
        </section>
      </div>

      {mounted && lightboxImg && <Lightbox src={lightboxImg} onClose={() => setLightboxImg(null)} />}
      {mounted && sizeChartOpen && sizeChartImages.length > 0 && (
        <SizeChartModal images={sizeChartImages} onClose={() => setSizeChartOpen(false)} />
      )}
      {mounted && zoomOpen && images.length > 0 && (
        <ImageZoomModal
          images={images}
          index={activeImage}
          onIndexChange={setActiveImage}
          onClose={() => setZoomOpen(false)}
          alt={product.name}
        />
      )}
    </div>
  );
}
