'use client';

import { memo, useCallback, useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Heart, Bell, ShoppingBag, Sparkles } from 'lucide-react';
import { formatINR } from '@/lib/utils';
import { applyDiscount, isDiscountLive } from '@/lib/discount';
import { getVariantTotalStock, getSizeStock } from '@/lib/stock';
import { useWishlist } from '@/components/WhishlistContext';
import { useCart } from '@/components/CartContext';

const NotifyMeModal = dynamic(() => import('@/components/Notifymemodal'), { ssr: false });

function ProductCard({ product, priority = false }) {
  const router = useRouter();
  const { addItem } = useCart();
  const variant = product.variants?.[0];
  const primaryImage = variant?.images?.[0] || '/placeholder.png';
  const secondaryImage = variant?.images?.[1] || null;

  const [now, setNow] = useState(null);
  useEffect(() => {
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

  const regularPrice = product.basePrice || variant?.price || 0;
  const liveDiscountPrice = product.discount
    ? now
      ? isDiscountLive(product, now)
        ? applyDiscount(regularPrice, product.discount)
        : null
      : product.discountPrice != null
        ? product.discountPrice
        : isDiscountLive(product)
          ? applyDiscount(regularPrice, product.discount)
          : null
    : product.discountPrice ?? null;

  const isDiscount = liveDiscountPrice != null && liveDiscountPrice < regularPrice;
  const price = isDiscount ? liveDiscountPrice : regularPrice;
  const compareAt = isDiscount ? regularPrice : variant?.compareAtPrice || 0;
  const hasOffer = compareAt > price;
  const discountPct = hasOffer ? Math.round(((compareAt - price) / compareAt) * 100) : 0;

  const productHref = product.href || `/product/${product.slug}`;

  const totalStock = getVariantTotalStock(variant);
  const outOfStock = totalStock <= 0;
  const lowStock = !outOfStock && totalStock <= 5;

  const wishId = product.id ?? product._id ?? product.slug;
  const { isWishlisted, toggleWishlist } = useWishlist();
  const wishlisted = isWishlisted(wishId);

  const [notifyOpen, setNotifyOpen] = useState(false);

  const handleWishlistClick = useCallback(
    (e) => {
      e.preventDefault();
      e.stopPropagation();
      toggleWishlist(wishId);
    },
    [toggleWishlist, wishId]
  );

  const sizes = Array.isArray(variant?.sizes) ? variant.sizes : [];
  const isOneSizeOnly =
    sizes.length === 0 ||
    (sizes.length === 1 && /one\s*size|free\s*size|^os$/i.test(String(sizes[0]?.size || '').trim()));
  const needsSelection =
    !isOneSizeOnly ||
    (Array.isArray(product.variants) && product.variants.length > 1) ||
    Boolean(product.optionGroups?.some((g) => g.required !== false));

  const handleQuickAdd = useCallback(
    (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (!variant || outOfStock) return;

      // Require customer to visit product page when multiple sizes, shades, or options exist
      if (needsSelection) {
        router.push(productHref);
        return;
      }

      const chosenSize = sizes[0]?.size || 'One Size';
      const stock = getSizeStock(variant, chosenSize);

      addItem(
        {
          productId: product._id || product.id,
          variantId: variant._id,
          comboId: null,
          name: product.name,
          image: primaryImage,
          color: variant.color || '',
          size: chosenSize,
          sleeveType: '',
          zipType: '',
          customSelections: [],
          pantOption: null,
          shawlOption: null,
          price,
          priceSource: isDiscount ? 'discount' : 'regular',
          weight: product.weight || 0,
          qty: 1,
          stock: stock > 0 ? stock : totalStock,
        },
        { openDrawer: true }
      );
    },
    [addItem, isDiscount, needsSelection, outOfStock, price, primaryImage, product, productHref, router, sizes, totalStock, variant]
  );

  const colors = Array.isArray(product.variants)
    ? product.variants.map((v) => v?.colorHex || v?.color).filter(Boolean).slice(0, 4)
    : [];

  return (
    <article className="group relative flex flex-col font-body" data-reveal="card">
      {/* 3:4 Image Frame */}
      <div className="relative overflow-hidden bg-[#FBE9DF] border border-[#E8D6CB] rounded-[4px]">
        {/* Wishlist button */}
        <button
          type="button"
          onClick={handleWishlistClick}
          aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          aria-pressed={wishlisted}
          className="absolute top-3 right-3 z-20 flex items-center justify-center w-9 h-9 rounded-full bg-[#FFF8F1]/92 backdrop-blur-sm border border-[#D9BBA8]/70 transition-all duration-300 hover:bg-[#211B1B] hover:border-[#211B1B] active:scale-90"
        >
          <Heart
            size={16}
            strokeWidth={1.6}
            style={{ color: wishlisted ? '#A77B68' : '#261E1C' }}
            fill={wishlisted ? '#EFC0AB' : 'none'}
          />
        </button>

        {/* Badges */}
        <div className="absolute top-3 left-3 z-20 flex flex-col gap-1.5 pointer-events-none">
          {outOfStock ? (
            <span className="px-2.5 py-1 text-[11px] font-medium uppercase tracking-[0.14em] bg-[#211B1B]/90 text-[#FFF8F1] rounded-[2px]">
              Sold Out
            </span>
          ) : discountPct > 0 ? (
            <span className="px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] bg-[#EFC0AB] text-[#211B1B] rounded-[2px]">
              {discountPct}% Off
            </span>
          ) : product.isActiveSeller ? (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium uppercase tracking-[0.12em] bg-[#FFF8F1]/92 text-[#261E1C] border border-[#D9BBA8]/60 rounded-[2px]">
              <Sparkles size={10} className="text-[#A77B68]" /> New
            </span>
          ) : lowStock ? (
            <span className="px-2.5 py-1 text-[11px] font-medium uppercase tracking-[0.12em] bg-[#211B1B]/85 text-[#EFC0AB] rounded-[2px]">
              Only {totalStock} Left
            </span>
          ) : null}
        </div>

        <Link href={productHref} prefetch={false} className="block relative aspect-[3/4] overflow-hidden">
          <Image
            src={primaryImage}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            quality={82}
            priority={priority}
            className={`object-cover transition-all duration-700 ease-out ${
              secondaryImage ? 'group-hover:opacity-0' : 'group-hover:scale-105'
            } ${outOfStock ? 'grayscale opacity-70' : ''}`}
          />

          {secondaryImage && !outOfStock && (
            <Image
              src={secondaryImage}
              alt={`${product.name} alternate view`}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              quality={78}
              className="object-cover opacity-0 scale-105 transition-all duration-700 ease-out group-hover:opacity-100 group-hover:scale-100"
            />
          )}
        </Link>

        {/* Hover button: adds straight to cart for One Size, opens product page to select size otherwise */}
        {!outOfStock && (
          <div className="absolute inset-x-0 bottom-0 p-3 translate-y-full opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300 ease-out z-20">
            <button
              type="button"
              onClick={handleQuickAdd}
              className="w-full py-2.5 bg-[#211B1B]/95 hover:bg-[#A77B68] backdrop-blur-sm text-[#FFF8F1] text-[12px] font-medium tracking-[0.14em] uppercase flex items-center justify-center gap-2 rounded-[2px] border border-[#EFC0AB]/30 transition-colors"
            >
              <ShoppingBag size={14} strokeWidth={1.7} className="text-[#EFC0AB]" />
              {needsSelection ? 'Select Size' : 'Add to Cart'}
            </button>
          </div>
        )}
      </div>

      {/* Product Meta (Outfit with comfortable legible sizing) */}
      <div className="pt-3.5 flex flex-col flex-1">
        <Link href={productHref} prefetch={false} className="block group/title">
          <h3 className="font-body text-[15px] sm:text-[16px] font-medium leading-snug text-[#261E1C] group-hover/title:text-[#A77B68] transition-colors line-clamp-2 min-h-[2.6rem]">
            {product.name}
          </h3>
        </Link>

        <div className="mt-1.5 flex items-baseline gap-2.5 flex-wrap">
          <span className="text-[15.5px] sm:text-[16px] font-semibold text-[#211B1B]">
            {formatINR(price)}
          </span>
          {hasOffer && (
            <span className="text-[13.5px] line-through text-[#79665D]/75">
              {formatINR(compareAt)}
            </span>
          )}
        </div>

        {colors.length > 1 && (
          <div className="mt-2 flex items-center gap-1.5">
            {colors.map((c, idx) => (
              <span
                key={idx}
                className="w-2.5 h-2.5 rounded-full border border-[#D9BBA8]"
                style={{ background: /^#|^rgb/i.test(c) ? c : '#D9BBA8' }}
              />
            ))}
            <span className="text-xs text-[#79665D] ml-1">
              {product.variants.length} shades
            </span>
          </div>
        )}

        {outOfStock && (
          <>
            <button
              type="button"
              onClick={() => setNotifyOpen(true)}
              className="mt-3 w-full inline-flex items-center justify-center gap-2 py-2 text-xs font-medium uppercase tracking-[0.14em] border border-[#211B1B] text-[#211B1B] hover:bg-[#211B1B] hover:text-[#FFF8F1] transition-colors rounded-[2px]"
            >
              <Bell size={13} strokeWidth={1.6} />
              Notify Me
            </button>
            {notifyOpen && <NotifyMeModal product={product} onClose={() => setNotifyOpen(false)} />}
          </>
        )}
      </div>
    </article>
  );
}

export default memo(ProductCard);
