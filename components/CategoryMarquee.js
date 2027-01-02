'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';

function CategoryLineIcon({ name = '' }) {
  const n = name.toLowerCase();
  if (n.includes('saree') || n.includes('salwar')) {
    return (
      <svg width="26" height="26" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.25">
        <path d="M12 4h8l2 7-4 17H14L10 11l2-7z" />
        <path d="M11 10l10 8M11 14l8 6" />
      </svg>
    );
  }
  if (n.includes('kurti') || n.includes('umbrella') || n.includes('night')) {
    return (
      <svg width="26" height="26" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.25">
        <path d="M12 5h8l4 6-3 2-1-2v16H12V11l-1 2-3-2 4-6z" />
        <path d="M14 5c0 2 4 2 4 0M12 18h8" />
      </svg>
    );
  }
  if (n.includes('dress') || n.includes('gown')) {
    return (
      <svg width="26" height="26" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.25">
        <path d="M13 4h6l1 7 5 16H7l5-16 1-7z" />
        <path d="M12 11h8" />
      </svg>
    );
  }
  if (n.includes('ethnic') || n.includes('set')) {
    return (
      <svg width="26" height="26" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.25">
        <path d="M11 4h10l2 9-2 15H11L9 13l2-9z" />
        <path d="M11 13h10M16 4v9" />
      </svg>
    );
  }
  if (n.includes('fusion')) {
    return (
      <svg width="26" height="26" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.25">
        <path d="M11 4h10l1 9H10l1-9zM10 16h12l2 12h-6l-2-8-2 8H8l2-12z" />
      </svg>
    );
  }
  return (
    <svg width="26" height="26" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.25">
      <circle cx="16" cy="14" r="6" />
      <path d="M16 20v7M13 24h6M16 5l1.5 2L16 9l-1.5-2L16 5z" />
    </svg>
  );
}

/**
 * CategoryMarquee — Auto-scrolling, seamlessly looping horizontal category strip
 * with pointer-hover pause, smooth mouse drag & touch swipe, and click-to-filter navigation.
 */
export default function CategoryMarquee({ categories = [] }) {
  const router = useRouter();
  const trackRef = useRef(null);
  const groupRef = useRef(null);
  const offsetRef = useRef(0);
  const pausedRef = useRef(false);
  const dragRef = useRef({ active: false, startX: 0, startOffset: 0, moved: 0 });
  const [dragging, setDragging] = useState(false);

  // Quadruple items so wide monitors never see an empty gap during seamless looping
  const looped = [...categories, ...categories, ...categories, ...categories];

  useEffect(() => {
    const track = trackRef.current;
    const group = groupRef.current;
    if (!track || !group || !categories.length) return undefined;

    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    let rafId;
    let lastTime = performance.now();
    const SPEED_PX_PER_SEC = 38; // slow, luxurious glide

    const wrapOffset = (val) => {
      const span = group.offsetWidth;
      if (!span) return val;
      let next = val % span;
      if (next > 0) next -= span;
      return next;
    };

    const tick = (now) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (!prefersReduced && !pausedRef.current && !dragRef.current.active) {
        offsetRef.current = wrapOffset(offsetRef.current - SPEED_PX_PER_SEC * dt);
      }
      track.style.transform = `translate3d(${offsetRef.current}px, 0, 0)`;
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [categories]);

  const onPointerEnter = () => {
    pausedRef.current = true;
  };
  const onPointerLeave = () => {
    pausedRef.current = false;
    if (dragRef.current.active) {
      dragRef.current.active = false;
      setDragging(false);
    }
  };
  const onPointerDown = (e) => {
    pausedRef.current = true;
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startOffset: offsetRef.current,
      moved: 0,
    };
    setDragging(true);
  };
  const onPointerMove = (e) => {
    if (!dragRef.current.active || !groupRef.current) return;
    const dx = e.clientX - dragRef.current.startX;
    dragRef.current.moved = Math.max(dragRef.current.moved, Math.abs(dx));
    const span = groupRef.current.offsetWidth || 1;
    let next = (dragRef.current.startOffset + dx) % span;
    if (next > 0) next -= span;
    offsetRef.current = next;
  };
  const onPointerUp = () => {
    if (!dragRef.current.active) return;
    dragRef.current.active = false;
    setDragging(false);
  };

  // Horizontal mouse-wheel scrolling
  const onWheel = (e) => {
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.shiftKey) {
      e.preventDefault();
      const delta = e.deltaX || e.deltaY;
      const span = groupRef.current?.offsetWidth || 1;
      let next = (offsetRef.current - delta) % span;
      if (next > 0) next -= span;
      offsetRef.current = next;
    }
  };

  const handleCategoryClick = (e, cat) => {
    // Ignore click if user dragged the strip
    if (dragRef.current.moved > 6) {
      e.preventDefault();
      dragRef.current.moved = 0;
      return;
    }
    const href = cat.slug ? `/products?category=${encodeURIComponent(cat.slug)}` : `/search?q=${encodeURIComponent(cat.name)}`;
    router.push(href);
  };

  if (!categories.length) return null;

  return (
    <section
      aria-label="Browse Categories"
      className="relative bg-[#FBE9DF] border-y border-[#D9BBA8]/75 overflow-hidden select-none touch-pan-y"
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onWheel={onWheel}
      style={{ cursor: dragging ? 'grabbing' : 'grab' }}
    >
      {/* Subtle soft edge fades */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-0 bottom-0 w-10 sm:w-20 z-10 bg-gradient-to-r from-[#FBE9DF] to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-0 top-0 bottom-0 w-10 sm:w-20 z-10 bg-gradient-to-l from-[#FBE9DF] to-transparent"
      />

      <div ref={trackRef} className="flex w-max will-change-transform">
        {/* Reference group used to measure seamless loop span */}
        <div ref={groupRef} className="flex items-stretch shrink-0 divide-x divide-[#D9BBA8]/55">
          {categories.map((cat) => (
            <button
              key={`ref-${cat.slug || cat.name}`}
              type="button"
              onClick={(e) => handleCategoryClick(e, cat)}
              className="group min-w-[155px] sm:min-w-[205px] lg:min-w-[235px] flex flex-col items-center justify-center gap-2 py-5 sm:py-6 px-6 text-[#261E1C] hover:bg-[#F7D5C5]/60 transition-colors duration-300"
            >
              <span className="text-[#A77B68] group-hover:text-[#211B1B] group-hover:-translate-y-0.5 transition-all duration-300">
                <CategoryLineIcon name={cat.name} />
              </span>
              <span className="font-body text-[11.5px] font-medium tracking-[0.16em] uppercase whitespace-nowrap">
                {cat.name}
              </span>
            </button>
          ))}
        </div>

        {/* Seamless trailing repeats */}
        {looped.slice(categories.length).map((cat, idx) => (
          <button
            key={`dup-${idx}-${cat.slug || cat.name}`}
            type="button"
            onClick={(e) => handleCategoryClick(e, cat)}
            aria-hidden="true"
            tabIndex={-1}
            className="group min-w-[155px] sm:min-w-[205px] lg:min-w-[235px] flex flex-col items-center justify-center gap-2 py-5 sm:py-6 px-6 text-[#261E1C] border-l border-[#D9BBA8]/55 hover:bg-[#F7D5C5]/60 transition-colors duration-300 shrink-0"
          >
            <span className="text-[#A77B68] group-hover:text-[#211B1B] group-hover:-translate-y-0.5 transition-all duration-300">
              <CategoryLineIcon name={cat.name} />
            </span>
            <span className="font-body text-[11.5px] font-medium tracking-[0.16em] uppercase whitespace-nowrap">
              {cat.name}
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}
