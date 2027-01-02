'use client';

/**
 * BrandLogo — Unified Varam House floral logo component.
 * Renders /logo.png?v=varam everywhere using a native <img> tag so browsers
 * bypass any stale cached logo and render the exact file from public/logo.png.
 */
export default function BrandLogo({
  alt = 'Varam House — Curated Fashion Boutique',
  className = '',
  heightClass = 'h-10',
  width = 180,
  height = 72,
  priority = false,
  tone = 'auto', // 'auto' | 'light' | 'dark'
}) {
  return (
    <span className={`inline-flex items-center shrink-0 ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/logo.png?v=varam"
        alt={alt}
        width={width}
        height={height}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        className={`${heightClass} w-auto object-contain select-none transition-transform duration-300 ${
          tone === 'dark' ? 'drop-shadow-[0_1px_6px_rgba(239,192,171,0.18)]' : ''
        }`}
      />
    </span>
  );
}
