'use client';

import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * Editorial section reveal using Framer Motion (transform + opacity only).
 */
export function Reveal({ children, delay = 0, y = 24, className = '' }) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.75, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Subtle decorative floral hairline divider used across editorial sections.
 */
export function FloralDivider({ className = '', tone = 'light' }) {
  const stroke = tone === 'dark' ? '#EFC0AB' : '#A77B68';
  const line = tone === 'dark' ? 'rgba(239,192,171,0.3)' : '#D9BBA8';
  return (
    <div className={`flex items-center justify-center gap-3 ${className}`} aria-hidden="true">
      <span className="h-px w-10 sm:w-14" style={{ background: line }} />
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
        <path
          d="M12 3C13.5 6.5 17.5 10.5 21 12C17.5 13.5 13.5 17.5 12 21C10.5 17.5 6.5 13.5 3 12C6.5 10.5 10.5 6.5 12 3Z"
          stroke={stroke}
          strokeWidth="1"
        />
        <circle cx="12" cy="12" r="2" fill={stroke} opacity="0.7" />
      </svg>
      <span className="h-px w-10 sm:w-14" style={{ background: line }} />
    </div>
  );
}

/**
 * GSAP ScrollTrigger staggered grid reveal wrapper.
 */
export function StaggerReveal({ children, className = '', selector = '[data-reveal]' }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;

    const ctx = gsap.context(() => {
      const targets = el.querySelectorAll(selector);
      if (!targets.length) return;
      gsap.fromTo(
        targets,
        { opacity: 0, y: 28 },
        {
          opacity: 1,
          y: 0,
          duration: 0.75,
          stagger: 0.08,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 84%',
            once: true,
          },
        }
      );
    }, el);

    return () => ctx.revert();
  }, [selector]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
